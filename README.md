# The $97 Efficiency Briefing (the Tripwire)

An interactive diagnostic for **Limited to Limitless**. The buyer pays $97,
then the tool turns the hours their team loses on repeatable work into a real
dollar number, ranks the **top 3 fixes**, and walks them through building each
one into a **reusable project in their own AI** — with an editable schedule.

> Free Time-Calculator (the front door) → **this $97 Briefing** → the $500 Live Lab.

---

## What's in here (you only ever edit one file for content)

| File | What it is |
|---|---|
| **`data.js`** | 👈 **The one file to edit.** All 10 tasks, the prompts, the numbers, every line of copy, the price. Plain English. |
| `index.html` | The page shell. |
| `styles.css` | The look (executive glass-chrome). |
| `app.js` | The flow logic. You won't need to touch this. |
| `api/checkout.js` | Starts the Stripe $97 checkout. |
| `api/verify.js` | Confirms payment and unlocks the tool. |
| `api/brain.js` | The AI "brain" (via OpenRouter) that personalises the build steps. |
| `api/lead.js` | Emails the Briefing + sends the data to GoHighLevel. |
| `api/webhook.js` | Optional Stripe backstop. |
| `assets/logo.svg` | Placeholder logo — **replace with your $97 logo** (keep the name `logo.svg`, or use a PNG and update the filename in `index.html`). |
| `.env.example` | The list of keys to add in Vercel (no real keys live here). |

---

## The tool works in three levels — turn things on when you're ready

1. **Right now, with zero keys:** the whole dashboard, reveal, build steps and
   schedule work — open any URL with **`?preview=1`** on the end to click through
   the full live Time-Leak Dashboard without paying. Only **payment** and
   **emailing** need keys.
2. **Add Stripe:** the $97 gate goes live and buyers unlock the tool.
3. **Add OpenRouter + Resend + GHL:** the AI personalises the build steps, the
   Briefing gets emailed, and buyers flow into your CRM.

So you can ship it and switch things on one at a time.

---

## Step 1 — Put the code on GitHub (you do this)

The repo already exists: **github.com/lisamurphy-ltl/ltl-tripwire-efficiency-briefing**

1. Open the repo in your browser.
2. Click **Add file → Upload files**.
3. Drag **everything inside this folder** into the box (the files, the `api`
   folder, and the `assets` folder). *Don't* drag a `node_modules` folder if you
   ever see one — skip it.
4. Scroll down, click **Commit changes**.

That's it — the code is on GitHub.

## Step 2 — Connect it to Vercel (I'll walk you through, or do it with me)

1. Go to **vercel.com → Add New → Project**.
2. Choose **Import** next to `ltl-tripwire-efficiency-briefing`.
3. Leave all settings default. Click **Deploy**.
4. In ~30 seconds you'll get a live link like `ltl-tripwire-efficiency-briefing.vercel.app`.
   Open it with **`?preview=1`** on the end (e.g. `…vercel.app/?preview=1`) to drive
   the whole dashboard before payment is even switched on.

## Step 3 — Add your keys (in Vercel → Settings → Environment Variables)

Add these one at a time. The full list with hints is in `.env.example`.

**To take payment ($97):**
- `STRIPE_SECRET_KEY` — from your Stripe dashboard (Developers → API keys → Secret key).

**To email the Briefing:**
- `RESEND_API_KEY` — from resend.com (after you verify your sending domain).
- `RESEND_FROM` — e.g. `Lisa Murphy <lisa@limitedtolimitless.com>` (a verified sender).
- `ADMIN_BCC` — `admin@limitedtolimitless.com`.

**To turn on the AI brain:**
- `OPENROUTER_API_KEY` — from openrouter.ai.
- ⚠️ In OpenRouter → **Settings → Privacy**, turn **OFF** "log/train on prompts" so it honours your no-train rule.

**To feed GoHighLevel (optional):**
- `GHL_INBOUND_WEBHOOK_URL` — make a GHL Workflow with an *Inbound Webhook* trigger and paste its URL.

**Your owner access (recommended):**
- `ADMIN_CODE` — a private passphrase you choose. Your permanent owner link is then
  `https://your-domain/?admin=THAT-CODE`. It opens the full tool for you, free, and
  saves nothing to your leads. Keep the link private — anyone with it gets in free.

### Where do my leads go?
Every completed Briefing emails you a copy (BCC `admin@limitedtolimitless.com`) and
pushes the buyer + their "biggest leak" into GoHighLevel (tags `briefing-buyer`,
`icp-b-buyer`). So your "admin view" of who's using it lives in your inbox and GHL —
no separate login to manage. (Want a built-in results dashboard instead? That needs a
small datastore — ask and I'll add it.)

After adding keys, click **Redeploy** once so they take effect.

## Step 4 — Your domain (Cloudflare — I'll do the DNS with you)

Pick the final address (e.g. `briefing.limitedtolimitless.com`). In Vercel →
Project → **Domains**, add it. Then in Cloudflare add the record Vercel shows you
(a CNAME → `cname.vercel-dns.com`), set to **DNS only (grey cloud)**.

## Step 5 — One test before you share it

- Use Stripe **test mode** (a `sk_test_...` key) and card `4242 4242 4242 4242`,
  any future date / any CVC. Buy the Briefing, confirm it unlocks and the email
  arrives. Then swap to your live key.

---

## Tuning the numbers later

Open `data.js`. Every task has `hoursDefault`, `recoverPct` (how much time AI gives
back), and `recoverMin`/`recoverMax` (the band the AI must stay inside). Change a
number, re-upload the file to GitHub, and Vercel updates the live site in under a
minute. The math always shows its work on screen, so nothing is a black box.

_Be Limitless. Be Bold._
