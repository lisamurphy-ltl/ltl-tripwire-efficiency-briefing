// GET /api/admin           -> { paymentConfigured } (used to disable ?preview once Stripe is live)
// GET /api/admin?code=XXXX  -> { ok } true only if XXXX matches ADMIN_CODE (your private owner code)
//
// Set ADMIN_CODE in Vercel to whatever passphrase you like, then your owner link is:
//   https://your-domain/?admin=THAT-CODE
// It unlocks the full tool for you, free, and saves nothing to your leads.
module.exports = async (req, res) => {
  const code = (req.query && req.query.code) || "";
  const configured = !!process.env.STRIPE_SECRET_KEY;
  const adminCode = process.env.ADMIN_CODE || "";

  if (code) {
    const ok = adminCode.length > 0 && code === adminCode;
    res.status(200).json({ ok: ok, owner: ok, paymentConfigured: configured });
    return;
  }
  res.status(200).json({ ok: false, paymentConfigured: configured });
};
