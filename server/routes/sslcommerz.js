// SSLCommerz hosted checkout (cards, bKash, Nagad, Rocket, internet banking).
// Env: SSLCZ_STORE_ID, SSLCZ_STORE_PASSWORD, SSLCZ_LIVE=true for real payments (sandbox otherwise),
// FRONTEND_URL (where students return to) and optionally BACKEND_URL (public URL of this API for callbacks).
// Every result is confirmed with SSLCommerz's Validation API before a payment is marked paid.
const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const Payment = require('../models/Payment');
const { requireAuth } = require('../middleware/auth');

const STORE_ID = process.env.SSLCZ_STORE_ID;
const STORE_PASS = process.env.SSLCZ_STORE_PASSWORD;
const LIVE = process.env.SSLCZ_LIVE === 'true';
const HOST = LIVE ? 'https://securepay.sslcommerz.com' : 'https://sandbox.sslcommerz.com';
const FRONTEND = (process.env.FRONTEND_URL || 'https://rizqaraglobaleducation.vercel.app').replace(/\/$/, '');
const enabled = Boolean(STORE_ID && STORE_PASS);

const PURPOSES = ['SOP & CV Writing', 'Visa Guidance', 'Application Processing', 'File Review', 'Consultancy Fee', 'Others'];
const LIMITS = { BDT: [10, 500000], USD: [1, 5000] };

const backendUrl = req => (process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');

router.get('/status', (req, res) => res.json({ enabled, live: LIVE }));

// Start a payment: create a pending record, open an SSLCommerz session, return the checkout URL.
router.post('/init', requireAuth, async (req, res) => {
  if (!enabled) return res.status(503).json({ message: 'Online payment is not available yet. Please use bKash, Nagad or Rocket.' });
  const currency = req.body.currency === 'USD' ? 'USD' : 'BDT';
  const amount = Math.round(Number(req.body.amount) * 100) / 100;
  const purpose = PURPOSES.includes(req.body.purpose) ? req.body.purpose : null;
  const [min, max] = LIMITS[currency];
  if (!purpose) return res.status(400).json({ message: 'Please choose what the payment is for.' });
  if (!(amount >= min && amount <= max)) return res.status(400).json({ message: `Amount must be between ${min} and ${max} ${currency}.` });

  const tranId = `RQ${Date.now()}${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const payment = await Payment.create({ student: req.user._id, amount, currency, method: 'SSLCommerz', transactionId: tranId, purpose, status: 'pending' });
  const back = backendUrl(req);
  const u = req.user;
  const form = new URLSearchParams({
    store_id: STORE_ID, store_passwd: STORE_PASS,
    total_amount: amount.toFixed(2), currency, tran_id: tranId,
    success_url: `${back}/api/payments/sslcommerz/return/success`,
    fail_url: `${back}/api/payments/sslcommerz/return/fail`,
    cancel_url: `${back}/api/payments/sslcommerz/return/cancel`,
    ipn_url: `${back}/api/payments/sslcommerz/ipn`,
    cus_name: u.name || 'Student', cus_email: u.email, cus_phone: u.phone || 'Not provided',
    cus_add1: 'Not provided', cus_city: 'Dhaka', cus_postcode: '1000', cus_country: u.country || 'Bangladesh',
    shipping_method: 'NO',
    product_name: purpose, product_category: 'Education Services', product_profile: 'non-physical-goods',
    value_a: String(payment._id),
  });
  try {
    const r = await fetch(`${HOST}/gwprocess/v4/api.php`, { method: 'POST', body: form });
    const data = await r.json();
    if (data.status !== 'SUCCESS' || !data.GatewayPageURL) {
      await Payment.updateOne({ _id: payment._id }, { status: 'failed' });
      console.error('[sslcommerz] session failed:', data.failedreason);
      return res.status(502).json({ message: 'Could not start the payment. Please try again or use bKash/Nagad.' });
    }
    res.json({ url: data.GatewayPageURL, transactionId: tranId });
  } catch (err) {
    await Payment.updateOne({ _id: payment._id }, { status: 'failed' });
    console.error('[sslcommerz] init error:', err.message);
    res.status(502).json({ message: 'Could not reach the payment gateway. Please try again.' });
  }
});

/** Confirms a val_id with SSLCommerz and, if it matches our pending payment, marks it accepted. */
async function confirm(valId) {
  if (!valId) return null;
  const q = new URLSearchParams({ val_id: valId, store_id: STORE_ID, store_passwd: STORE_PASS, format: 'json' });
  const r = await fetch(`${HOST}/validator/api/validationserverAPI.php?${q}`);
  const v = await r.json();
  if (v.status !== 'VALID' && v.status !== 'VALIDATED') return null;
  const payment = await Payment.findOne({ transactionId: v.tran_id, method: 'SSLCommerz' });
  if (!payment) return null;
  const paid = Number(v.currency_amount || v.amount);
  const currencyOk = (v.currency_type || v.currency) === payment.currency;
  if (!currencyOk || !(paid >= payment.amount - 0.01)) {
    console.error('[sslcommerz] amount/currency mismatch for', v.tran_id, v.currency_type, paid);
    return null;
  }
  if (payment.status !== 'accepted') {
    payment.status = 'accepted';
    payment.gateway = { valId, bankTranId: v.bank_tran_id, cardType: v.card_type, paidAmount: paid, validatedAt: new Date() };
    await payment.save();
  }
  return payment;
}

const form = express.urlencoded({ extended: false });

// The student's browser comes back here from SSLCommerz (POST form), then is sent to the dashboard.
router.post('/return/:result', form, async (req, res) => {
  const result = ['success', 'fail', 'cancel'].includes(req.params.result) ? req.params.result : 'fail';
  const body = req.body || {}; // Express 5 leaves req.body undefined when nothing was posted
  let outcome = result;
  try {
    if (result === 'success') {
      outcome = (await confirm(body.val_id)) ? 'success' : 'pending';
    } else if (body.tran_id) {
      await Payment.updateOne({ transactionId: body.tran_id, method: 'SSLCommerz', status: 'pending' }, { status: result === 'cancel' ? 'cancelled' : 'failed' });
    }
  } catch (err) {
    console.error('[sslcommerz] return error:', err.message);
    outcome = 'pending';
  }
  res.redirect(303, `${FRONTEND}/dashboard/payments?payment=${outcome}`);
});

// Server-to-server notification (works even if the student closes the browser).
router.post('/ipn', form, async (req, res) => {
  const body = req.body || {};
  try {
    if (body.status === 'VALID') await confirm(body.val_id);
    else if (body.tran_id && ['FAILED', 'CANCELLED', 'EXPIRED'].includes(body.status)) {
      await Payment.updateOne({ transactionId: body.tran_id, method: 'SSLCommerz', status: 'pending' }, { status: body.status === 'CANCELLED' ? 'cancelled' : 'failed' });
    }
  } catch (err) {
    console.error('[sslcommerz] ipn error:', err.message);
  }
  res.status(200).send('OK');
});

module.exports = router;
