const getUnitPrice = (product) => {
  const price = Number(product.price)
  const discountPrice = Number(product.discountPrice)
  return Number.isFinite(discountPrice) && discountPrice > 0 && discountPrice < price
    ? discountPrice
    : price
}

const calculateCartTotal = (cartItems) => cartItems.reduce(
  (total, item) => total + getUnitPrice(item.product) * item.quantity,
  0,
)

module.exports = { calculateCartTotal, getUnitPrice }
