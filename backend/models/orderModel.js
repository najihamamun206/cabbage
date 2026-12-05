const mongoose = require('mongoose')

const orderSchema = new mongoose.Schema(
  {
    tranId: { type: String, required: true, unique: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 0 },
    products: [{
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      title: { type: String, required: true },
      unitPrice: { type: Number, required: true },
      quantity: { type: Number, required: true, min: 1 },
    }],
    coupon: String,
    desc: String,
    customer: {
      cus_name: String,
      cus_email: String,
      cus_add1: String,
      cus_add2: String,
      cus_city: String,
      cus_state: String,
      cus_postcode: String,
      cus_phone: String,
    },
    status: { type: String, enum: ['PENDING', 'PAID', 'FAILED', 'CANCELLED'], default: 'PENDING' },
  },
  { timestamps: true },
)

module.exports = mongoose.model('Order', orderSchema)
