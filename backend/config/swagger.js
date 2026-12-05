const apiDocumentation = {
  openapi: '3.0.0',
  info: {
    title: 'Cabbage API',
    version: '1.0.0',
    description: 'Authentication, catalog, product, cart, payment, and administration endpoints.',
  },
  servers: [{ url: 'http://localhost:5000' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    '/api/v1/user/categories': {
      get: { tags: ['Catalog'], summary: 'List active categories', responses: { 200: { description: 'Categories' } } },
    },
    '/api/v1/user/products': {
      get: { tags: ['Products'], summary: 'List approved products', responses: { 200: { description: 'Products and pagination' } } },
    },
    '/api/v1/user/products/{id}': {
      get: {
        tags: ['Products'],
        summary: 'Get an approved product by ID or slug',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Product' }, 404: { description: 'Product not found' } },
      },
    },
    '/api/v1/user/cart/add': {
      post: {
        tags: ['Cart'],
        summary: "Add an approved product to the authenticated user's cart",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['productId'], properties: { productId: { type: 'string' }, quantity: { type: 'integer', minimum: 1, default: 1 } } } } },
        },
        responses: { 201: { description: 'Product added' }, 400: { description: 'Invalid quantity or insufficient stock' }, 401: { description: 'Authentication required' } },
      },
    },
    '/api/v1/user/cart': {
      get: {
        tags: ['Cart'],
        summary: "Get the authenticated user's cart and total",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Cart items and total' }, 401: { description: 'Authentication required' } },
      },
    },
    '/api/v1/user/cart/update/quantity/{cartId}': {
      post: {
        tags: ['Cart'],
        summary: "Increase or decrease an item in the authenticated user's cart",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'cartId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['type'], properties: { type: { type: 'string', enum: ['inc', 'dec'] } } } } },
        },
        responses: { 200: { description: 'Cart item updated or removed' }, 400: { description: 'Invalid operation or insufficient stock' }, 403: { description: 'Cart item belongs to another user' } },
      },
    },
    '/api/v1/user/payment': {
      post: {
        tags: ['Payments'],
        summary: 'Initialize an aamarPay payment for the current cart',
        description: 'Requires AAMARPAY_* environment variables to be configured.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['cus_name', 'cus_email', 'cus_phone'], properties: { cus_name: { type: 'string' }, cus_email: { type: 'string', format: 'email' }, cus_phone: { type: 'string' }, coupon: { type: 'string' } } } } },
        },
        responses: { 200: { description: 'Payment initialized; open data.payment_url' }, 400: { description: 'Invalid cart or customer details' }, 503: { description: 'Payment provider is not configured' } },
      },
    },
    '/api/v1/user/payment/verify/{id}': {
      get: {
        tags: ['Payments'],
        summary: 'Verify an aamarPay transaction belonging to the authenticated user',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Payment status' }, 404: { description: 'Order not found' }, 503: { description: 'Payment provider is not configured' } },
      },
    },
    '/api/v1/user/payment/retry': {
      post: {
        tags: ['Payments'],
        summary: 'Retry payment for a failed or cancelled order',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['orderId'], properties: { orderId: { type: 'string' } } } } },
        },
        responses: { 200: { description: 'Payment initialized again' }, 400: { description: 'Order cannot be retried' }, 404: { description: 'Order not found' }, 503: { description: 'Payment provider is not configured' } },
      },
    },
    '/api/v1/user/reorder': {
      post: {
        tags: ['Payments'],
        summary: 'Put products from a previous order back into the cart',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['orderId'], properties: { orderId: { type: 'string' } } } } },
        },
        responses: { 200: { description: 'Products added and unavailable products skipped' }, 404: { description: 'Order not found' } },
      },
    },
    '/api/v1/user/rating': {
      post: {
        tags: ['Products'],
        summary: 'Create or update a rating for an approved product',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['productId', 'rating'], properties: { productId: { type: 'string' }, rating: { type: 'integer', minimum: 1, maximum: 5 } } } } },
        },
        responses: { 200: { description: 'Rating and updated average' }, 400: { description: 'Invalid rating' }, 404: { description: 'Product not found' } },
      },
    },
    '/api/v1/vendor/create/coupon': {
      post: {
        tags: ['Coupons'],
        summary: 'Create a coupon as a vendor or administrator',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['code', 'discountType', 'discountValue'], properties: { code: { type: 'string' }, discountType: { type: 'string', enum: ['percent', 'fixed'] }, discountValue: { type: 'number' }, minPurchase: { type: 'number', default: 0 } } } } },
        },
        responses: { 201: { description: 'Coupon created' }, 400: { description: 'Invalid coupon data' }, 409: { description: 'Coupon already exists' } },
      },
    },
    '/api/v1/vendor/create/category': {
      post: {
        tags: ['Vendor catalog'],
        summary: 'Create a category for review',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name'], properties: { name: { type: 'string' } } } } } },
        responses: { 201: { description: 'Category created' }, 401: { description: 'Authentication required' } },
      },
    },
    '/api/v1/vendor/create/subcategory': {
      post: {
        tags: ['Vendor catalog'],
        summary: 'Create a subcategory for review',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name', 'parentCategory'], properties: { name: { type: 'string' }, parentCategory: { type: 'string' } } } } } },
        responses: { 201: { description: 'Subcategory created' }, 401: { description: 'Authentication required' } },
      },
    },
    '/api/v1/vendor/products/create': {
      post: {
        tags: ['Vendor products'],
        summary: 'Create a product for review',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'multipart/form-data': { schema: { type: 'object', required: ['title', 'price', 'category', 'subCategory'], properties: { title: { type: 'string' }, price: { type: 'number' }, category: { type: 'string' }, subCategory: { type: 'string' }, images: { type: 'array', items: { type: 'string', format: 'binary' } } } } } } },
        responses: { 201: { description: 'Product created' }, 401: { description: 'Authentication required' } },
      },
    },
    '/api/v1/vendor/products/{id}': {
      delete: {
        tags: ['Vendor products'],
        summary: 'Delete an owned product',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Product deleted' }, 404: { description: 'Product not found' } },
      },
    },
    '/api/v1/admin/products/{id}/status': {
      patch: {
        tags: ['Administration'],
        summary: 'Approve or reject a product',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['status'], properties: { status: { type: 'string', enum: ['pending', 'approved', 'rejected'] } } } } } },
        responses: { 200: { description: 'Product review updated' }, 401: { description: 'Authentication required' } },
      },
    },
  },
}

module.exports = apiDocumentation