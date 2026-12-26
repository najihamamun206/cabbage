const apiDocumentation = {
  openapi: '3.0.0',
  info: {
    title: 'Cabbage API',
    version: '1.0.0',
    description: 'Cabbage authentication, catalog, cart, wishlist, payment, review, vendor, and administration API.',
  },
  servers: [{ url: 'http://localhost:5000' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    '/api/v1/auth/registration': {
      post: { tags: ['Authentication'], summary: 'Register', security: [], responses: { 201: { description: 'Registered' } } },
    },
    '/api/v1/auth/login': {
      post: { tags: ['Authentication'], summary: 'Login', security: [], responses: { 200: { description: 'JWT returned' } } },
    },
    '/api/v1/auth/verify-email/{token}': {
      get: { tags: ['Authentication'], summary: 'Verify email', security: [], parameters: [{ name: 'token', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Verified' } } },
    },
    '/api/v1/auth/forgot-password': {
      post: { tags: ['Authentication'], summary: 'Forgot password', security: [], responses: { 200: { description: 'Reset email sent' } } },
    },
    '/api/v1/auth/reset-password/{token}': {
      post: { tags: ['Authentication'], summary: 'Reset password', security: [], parameters: [{ name: 'token', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Password reset' } } },
    },
    '/api/v1/user/profile': {
      get: { tags: ['Users'], summary: 'Get profile', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Profile' } } },
    },
    '/api/v1/user/categories': {
      get: { tags: ['Catalog'], summary: 'List categories', responses: { 200: { description: 'Categories' } } },
    },
    '/api/v1/user/category/{id}/subcategory': {
      get: { tags: ['Catalog'], summary: 'List subcategories', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Subcategories' } } },
    },
    '/api/v1/user/products': {
      get: { tags: ['Products'], summary: 'List approved products', responses: { 200: { description: 'Products' } } },
    },
    '/api/v1/user/products/{id}': {
      get: { tags: ['Products'], summary: 'Get product', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Product' } } },
    },
    '/api/v1/user/cart/add': {
      post: { tags: ['Cart'], summary: 'Add product to cart', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Added' } } },
    },
    '/api/v1/user/cart': {
      get: { tags: ['Cart'], summary: 'Get cart', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Cart' } } },
    },
    '/api/v1/user/cart/update/quantity/{cartId}': {
      post: { tags: ['Cart'], summary: 'Update cart quantity', security: [{ bearerAuth: [] }], parameters: [{ name: 'cartId', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Updated' } } },
    },
    '/api/v1/user/wishlist/add': {
      post: { tags: ['Wishlist'], summary: 'Add to wishlist', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Added' } } },
    },
    '/api/v1/user/wishlist': {
      get: { tags: ['Wishlist'], summary: 'Get wishlist', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Wishlist' } } },
    },
    '/api/v1/user/wishlist/{wishlistId}': {
      delete: { tags: ['Wishlist'], summary: 'Remove wishlist item', security: [{ bearerAuth: [] }], parameters: [{ name: 'wishlistId', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Removed' } } },
    },
    '/api/v1/user/rating': {
      post: { tags: ['Reviews'], summary: 'Add or update rating and comment', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Review saved' } } },
    },
    '/api/v1/user/rating/{productId}': {
      delete: { tags: ['Reviews'], summary: 'Delete rating and comment', security: [{ bearerAuth: [] }], parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Review deleted' } } },
    },
    '/api/v1/user/products/{productId}/reviews': {
      get: { tags: ['Reviews'], summary: 'List product reviews', parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Reviews' } } },
    },
    '/api/v1/user/payment': {
      post: { tags: ['Payments'], summary: 'Initialize payment', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Payment initialized' } } },
    },
    '/api/v1/user/payment/verify/{id}': {
      get: { tags: ['Payments'], summary: 'Verify payment', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Payment status' } } },
    },
    '/api/v1/user/payment/retry': {
      post: { tags: ['Payments'], summary: 'Retry failed or cancelled payment', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Payment retried' } } },
    },
    '/api/v1/user/reorder': {
      post: { tags: ['Payments'], summary: 'Re-add previous order to cart', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Cart updated' } } },
    },
    '/api/v1/vendor/dashboard': {
      get: { tags: ['Vendor'], summary: 'Vendor dashboard', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Dashboard' } } },
    },
    '/api/v1/vendor/create/category': {
      post: { tags: ['Vendor catalog'], summary: 'Create category', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/api/v1/vendor/create/subcategory': {
      post: { tags: ['Vendor catalog'], summary: 'Create subcategory', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/api/v1/vendor/create/coupon': {
      post: { tags: ['Coupons'], summary: 'Create coupon', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/api/v1/vendor/products/create': {
      post: { tags: ['Vendor products'], summary: 'Create product', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/api/v1/vendor/products/update/{id}': {
      post: { tags: ['Vendor products'], summary: 'Update product', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Updated' } } },
    },
    '/api/v1/vendor/products/{id}': {
      delete: { tags: ['Vendor products'], summary: 'Delete product', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Deleted' } } },
    },
    '/api/v1/vendor/products/bulk': {
      post: { tags: ['Vendor products'], summary: 'Import products from Excel', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Imported' } } },
    },
    '/api/v1/vendor/products/bulk/save': {
      post: { tags: ['Vendor products'], summary: 'Export products to Excel', security: [{ bearerAuth: [] }], responses: { 200: { description: 'XLSX file' } } },
    },
    '/api/v1/admin/dashboard': {
      get: { tags: ['Administration'], summary: 'Admin dashboard', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Dashboard' } } },
    },
    '/api/v1/admin/all-users': {
      get: { tags: ['Administration'], summary: 'List all users', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Users' } } },
    },
    '/api/v1/admin/active-users': {
      get: { tags: ['Administration'], summary: 'List active users', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Users' } } },
    },
    '/api/v1/admin/deactive-users': {
      get: { tags: ['Administration'], summary: 'List suspended users', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Users' } } },
    },
    '/api/v1/admin/user/{id}': {
      get: { tags: ['Administration'], summary: 'Get user', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'User' } } },
    },
    '/api/v1/admin/update/{id}': {
      post: { tags: ['Administration'], summary: 'Update user', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Updated' } } },
    },
    '/api/v1/admin/delete/{id}': {
      delete: { tags: ['Administration'], summary: 'Delete user', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Deleted' } } },
    },
    '/api/v1/admin/categories': {
      get: { tags: ['Administration'], summary: 'List categories', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Categories' } } },
    },
    '/api/v1/admin/update-category/{id}': {
      post: { tags: ['Administration'], summary: 'Update category', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Updated' } } },
    },
    '/api/v1/admin/delete-category/{id}': {
      post: { tags: ['Administration'], summary: 'Delete category', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Deleted' } } },
    },
    '/api/v1/admin/products/{id}/status': {
      patch: { tags: ['Administration'], summary: 'Approve or reject product', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Updated' } } },
    },
  },
}

module.exports = apiDocumentation
