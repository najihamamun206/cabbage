module.exports = {
  storeId: process.env.AAMARPAY_STORE_ID,
  signatureKey: process.env.AAMARPAY_SIGNATURE_KEY,
  paymentUrl: process.env.AAMARPAY_PAYMENT_URL,
  verifyUrl: process.env.AAMARPAY_VERIFY_URL,
  successUrl: process.env.AAMARPAY_SUCCESS_URL,
  failUrl: process.env.AAMARPAY_FAIL_URL,
  cancelUrl: process.env.AAMARPAY_CANCEL_URL,
  currency: process.env.AAMARPAY_CURRENCY || 'BDT',
  country: process.env.AAMARPAY_COUNTRY || 'Bangladesh',
}
