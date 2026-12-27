// POST /api/checkout — create a Stripe Checkout session for the $97 Briefing.
// Returns { url } for the browser to redirect to.
const Stripe = require("stripe");

function baseUrl(req) {
  if (process.env.PUBLIC_BASE_URL) return process.env.PUBLIC_BASE_URL.replace(/\/$/, "");
  const proto = req.headers["x-forwarded-proto"] || "https";
  return proto + "://" + req.headers["host"];
}

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "Method not allowed" }); return; }
  if (!process.env.STRIPE_SECRET_KEY) { res.status(500).json({ error: "Stripe not configured yet" }); return; }

  try {
    const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Please enter a valid checkout email." });
    }
    const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
    const amount = parseInt(process.env.PRICE_AMOUNT_CENTS || "9700", 10);
    const base = baseUrl(req);

    const lineItem = process.env.STRIPE_PRICE_ID
      ? { price: process.env.STRIPE_PRICE_ID, quantity: 1 }
      : {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: amount,
            product_data: {
              name: "The Efficiency Briefing",
              description: "Your interactive operations diagnostic + your top 3 fixes, built for your own AI.",
            },
          },
        };

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: email,
      after_expiration: { recovery: { enabled: true } },
      metadata: { offer: "efficiency-briefing", ...(req.body.cart_consent === true ? { cart_consent: "yes", cart_policy: "three_v1" } : {}) },
      line_items: [lineItem],
      payment_method_types: ["card"],
      allow_promotion_codes: true,
      success_url: base + "/?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: base + "/",
      custom_text: { submit: { message: "You'll get your Briefing the moment this clears." } },
    });

    res.status(200).json({ url: session.url });
  } catch (err) {
    res.status(500).json({ error: err.message || "Checkout failed" });
  }
};
