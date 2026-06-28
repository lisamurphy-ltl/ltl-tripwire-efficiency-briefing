// POST /api/brain — the bounded "brain". Personalises the build starters
// for the buyer's top 3 tasks, through ONE swappable provider (OpenRouter).
//
// Design notes (why this is safe):
//  - The DOLLAR math stays deterministic in app.js, using Lisa-approved
//    recover% that already sit inside each task's [recoverMin, recoverMax].
//    The model never touches the numbers — so it can never inflate them.
//  - The model only rewrites the project STARTERS (instructions/context/
//    sample) in plainer, more tailored language. If anything fails or no
//    key is set, the browser falls back to the fixed templates in data.js.
//  - Provider-agnostic: swap models by changing OPENROUTER_MODEL.

const CONFIG = require("../data.js");

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ builds: null }); return; }

  // No key yet → tool still works with fixed templates.
  if (!process.env.OPENROUTER_API_KEY) { res.status(200).json({ builds: null }); return; }

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const taskIds = (body && body.taskIds) || [];
  const isTeam = !!(body && body.isTeam);

  const tasks = taskIds.map(function (id) {
    return CONFIG.tasks.filter(function (t) { return t.id === id; })[0];
  }).filter(Boolean);
  if (!tasks.length) { res.status(200).json({ builds: null }); return; }

  const model = process.env.OPENROUTER_MODEL || "anthropic/claude-3.5-haiku";

  const taskBrief = tasks.map(function (t) {
    return {
      id: t.id, label: t.label, hint: t.hint,
      template: t.project,
    };
  });

  const sys = [
    "You write setup text for reusable AI 'projects' that a busy professional-services business owner will paste into ChatGPT, Claude, or Gemini.",
    "Audience: a non-technical owner who is the bottleneck in their business and fears delegating. Tone: plain, warm, direct, 4th-grade readable. No hype, no jargon, never the word 'leverage' or 'unlock'.",
    isTeam ? "They have a small team." : "They work mostly solo.",
    "For each task, rewrite the starter into: instructions (what the AI should always do, 2-4 sentences), context (what info the owner should add, one line), sample (what example to include, one line). Keep any [bracketed] fill-in cues.",
    "Return ONLY valid JSON, no prose, in this exact shape:",
    '{ "builds": { "<taskId>": { "starter": { "instructions": "...", "context": "...", "sample": "..." } } } }',
  ].join(" ");

  const user = "Tasks:\n" + JSON.stringify(taskBrief, null, 2);

  try {
    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + process.env.OPENROUTER_API_KEY,
        "Content-Type": "application/json",
        "X-Title": "LtL Efficiency Briefing",
      },
      body: JSON.stringify({
        model: model,
        temperature: 0.5,
        max_tokens: 1200,
        response_format: { type: "json_object" },
        messages: [{ role: "system", content: sys }, { role: "user", content: user }],
      }),
    });
    if (!r.ok) { res.status(200).json({ builds: null }); return; }
    const data = await r.json();
    const txt = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    let parsed = null;
    try { parsed = JSON.parse(txt); } catch (e) {
      // tolerate stray text around the JSON
      const m = txt && txt.match(/\{[\s\S]*\}/);
      if (m) { try { parsed = JSON.parse(m[0]); } catch (e2) { parsed = null; } }
    }
    if (!parsed || !parsed.builds) { res.status(200).json({ builds: null }); return; }

    // Keep only known task ids + the three starter fields (defensive).
    const clean = {};
    Object.keys(parsed.builds).forEach(function (id) {
      const known = CONFIG.tasks.some(function (t) { return t.id === id; });
      const s = parsed.builds[id] && parsed.builds[id].starter;
      if (known && s && (s.instructions || s.context || s.sample)) {
        clean[id] = { starter: { instructions: String(s.instructions || ""), context: String(s.context || ""), sample: String(s.sample || "") } };
      }
    });
    res.status(200).json({ builds: Object.keys(clean).length ? clean : null });
  } catch (err) {
    res.status(200).json({ builds: null });
  }
};
