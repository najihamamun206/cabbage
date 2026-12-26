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
    schemas: {
      ApiSuccess: {
        type: 'object',
        required: ['success'],
        properties: {
          success: { type: 'boolean', enum: [true] },
          message: { type: 'string' },
          data: {},
          user: { type: 'object', additionalProperties: true },
          token: { type: 'string' },
          tranId: { type: 'string' },
          total: { type: 'number' },
          pagination: { type: 'object', additionalProperties: true },
        },
        additionalProperties: true,
      },
      ApiError: {
        type: 'object',
        required: ['success', 'message'],
        properties: {
          success: { type: 'boolean', enum: [false] },
          message: { type: 'string' },
        },
        additionalProperties: true,
      },
    },
  },
  paths: {
    '/': {
      get: { tags: ['System'], summary: 'Check API health', security: [], responses: { 200: { description: 'API is running' } } },
    },
    '/api/v1/auth/registration': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a user or vendor',
        security: [],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['username', 'email', 'password'], properties: { username: { type: 'string' }, email: { type: 'string', format: 'email' }, password: { type: 'string', minLength: 6 }, role: { type: 'string', enum: ['user', 'vendor'], default: 'user' } } } } },
        },
        responses: { 201: { description: 'Registered' }, 400: { description: 'Required fields are missing' }, 409: { description: 'User already exists' } },
      },
    },
    '/api/v1/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Log in',
        security: [],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['email', 'password'], properties: { email: { type: 'string', format: 'email' }, password: { type: 'string' } } } } },
        },
        responses: { 200: { description: 'User and JWT returned' }, 401: { description: 'Invalid credentials' }, 403: { description: 'Account suspended' } },
      },
    },
    '/api/v1/auth/verify-email/{token}': {
      get: { tags: ['Authentication'], summary: 'Verify email', security: [], parameters: [{ name: 'token', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Verified' } } },
    },
    '/api/v1/auth/forgot-password': {
      post: {
        tags: ['Authentication'],
        summary: 'Request a password reset email',
        security: [],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['email'], properties: { email: { type: 'string', format: 'email' } } } } },
        },
        responses: { 200: { description: 'Reset email sent' }, 404: { description: 'User not found' } },
      },
    },
    '/api/v1/auth/reset-password/{token}': {
      post: {
        tags: ['Authentication'],
        summary: 'Reset password',
        security: [],
        parameters: [{ name: 'token', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['newPassword', 'confirmPassword'], properties: { newPassword: { type: 'string', minLength: 6 }, confirmPassword: { type: 'string', minLength: 6 } } } } },
        },
        responses: { 200: { description: 'Password reset' }, 400: { description: 'Invalid token or passwords do not match' } },
      },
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
      get: {
        tags: ['Products'],
        summary: 'List approved products',
        parameters: [
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'subCategory', in: 'query', schema: { type: 'string' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
        ],
        responses: { 200: { description: 'Products and pagination details' } },
      },
    },
    '/api/v1/user/products/{id}': {
      get: { tags: ['Products'], summary: 'Get product', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Product' } } },
    },
    '/api/v1/user/cart/add': {
      post: {
        tags: ['Cart'],
        summary: 'Add product to cart',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['productId'], properties: { productId: { type: 'string' }, quantity: { type: 'integer', minimum: 1, default: 1 } } } } },
        },
        responses: { 201: { description: 'Added' }, 400: { description: 'Invalid quantity or insufficient stock' }, 404: { description: 'Product not found' } },
      },
    },
    '/api/v1/user/cart': {
      get: { tags: ['Cart'], summary: 'Get cart', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Cart' } } },
    },
    '/api/v1/user/cart/update/quantity/{cartId}': {
      post: {
        tags: ['Cart'],
        summary: 'Increase or decrease cart quantity',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'cartId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['type'], properties: { type: { type: 'string', enum: ['inc', 'dec'] } } } } },
        },
        responses: { 200: { description: 'Updated or removed' }, 400: { description: 'Invalid operation or insufficient stock' }, 403: { description: 'Cart item belongs to another user' } },
      },
    },
    '/api/v1/user/wishlist/add': {
      post: {
        tags: ['Wishlist'],
        summary: 'Add product to wishlist',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['productId'], properties: { productId: { type: 'string' } } } } },
        },
        responses: { 201: { description: 'Added' }, 404: { description: 'Product not found' }, 409: { description: 'Already in wishlist' } },
      },
    },
    '/api/v1/user/wishlist': {
      get: { tags: ['Wishlist'], summary: 'Get wishlist', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Wishlist' } } },
    },
    '/api/v1/user/wishlist/{wishlistId}': {
      delete: { tags: ['Wishlist'], summary: 'Remove wishlist item', security: [{ bearerAuth: [] }], parameters: [{ name: 'wishlistId', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Removed' } } },
    },
    '/api/v1/user/rating': {
      post: {
        tags: ['Reviews'],
        summary: 'Add or update rating and optional comment',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['productId', 'rating'], properties: { productId: { type: 'string' }, rating: { type: 'integer', minimum: 1, maximum: 5 }, comment: { type: 'string', maxLength: 1000 } } } } },
        },
        responses: { 200: { description: 'Review and updated average rating' }, 400: { description: 'Invalid product, rating, or comment' }, 404: { description: 'Product not found' } },
      },
    },
    '/api/v1/user/rating/{productId}': {
      delete: { tags: ['Reviews'], summary: 'Delete rating and comment', security: [{ bearerAuth: [] }], parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Review deleted' } } },
    },
    '/api/v1/user/products/{productId}/reviews': {
      get: { tags: ['Reviews'], summary: 'List product reviews', parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Reviews' } } },
    },
    '/api/v1/user/payment': {
      post: {
        tags: ['Payments'],
        summary: 'Initialize payment for the current cart',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['cus_name', 'cus_email', 'cus_phone'], properties: { cus_name: { type: 'string' }, cus_email: { type: 'string', format: 'email' }, cus_phone: { type: 'string' }, cus_add1: { type: 'string' }, cus_add2: { type: 'string' }, cus_city: { type: 'string' }, cus_state: { type: 'string' }, cus_postcode: { type: 'string' }, coupon: { type: 'string' }, desc: { type: 'string' } } } } },
        },
        responses: { 200: { description: 'Payment initialized' }, 400: { description: 'Invalid cart or customer details' }, 503: { description: 'Payment provider is not configured' } },
      },
    },
    '/api/v1/user/payment/verify/{id}': {
      get: { tags: ['Payments'], summary: 'Verify payment', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Payment status' } } },
    },
    '/api/v1/user/payment/retry': {
      post: {
        tags: ['Payments'],
        summary: 'Retry a failed or cancelled payment',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['orderId'], properties: { orderId: { type: 'string' }, cus_name: { type: 'string' }, cus_email: { type: 'string', format: 'email' }, cus_phone: { type: 'string' }, cus_add1: { type: 'string' }, cus_add2: { type: 'string' }, cus_city: { type: 'string' }, cus_state: { type: 'string' }, cus_postcode: { type: 'string' } } } } },
        },
        responses: { 200: { description: 'Payment initialized again' }, 400: { description: 'Order cannot be retried or product stock is insufficient' }, 404: { description: 'Order not found' }, 503: { description: 'Payment provider is not configured' } },
      },
    },
    '/api/v1/user/reorder': {
      post: {
        tags: ['Payments'],
        summary: 'Re-add products from a previous order to cart',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['orderId'], properties: { orderId: { type: 'string' } } } } },
        },
        responses: { 200: { description: 'Cart updated, including skipped unavailable products' }, 404: { description: 'Order not found' } },
      },
    },
    '/api/v1/vendor/dashboard': {
      get: { tags: ['Vendor'], summary: 'Vendor dashboard', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Dashboard' } } },
    },
    '/api/v1/vendor/create/category': {
      post: {
        tags: ['Vendor catalog'],
        summary: 'Create category for review',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['name'], properties: { name: { type: 'string', minLength: 1 } } } } },
        },
        responses: { 201: { description: 'Created' }, 400: { description: 'Category name is required' } },
      },
    },
    '/api/v1/vendor/all/category': {
      get: { tags: ['Vendor catalog'], summary: 'List categories for vendor tools', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Categories' } } },
    },
    '/api/v1/vendor/all/subcategory': {
      get: { tags: ['Vendor catalog'], summary: 'List all subcategories', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Subcategories' } } },
    },
    '/api/v1/vendor/category/{id}/subcategory': {
      get: { tags: ['Vendor catalog'], summary: 'List subcategories for a category', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Subcategories' } } },
    },
    '/api/v1/vendor/user/{id}/category': {
      get: { tags: ['Vendor catalog'], summary: 'List categories owned by a user', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Categories' } } },
    },
    '/api/v1/vendor/create/subcategory': {
      post: {
        tags: ['Vendor catalog'],
        summary: 'Create subcategory',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['name', 'parentCategory'], properties: { name: { type: 'string', minLength: 1 }, parentCategory: { type: 'string' } } } } },
        },
        responses: { 201: { description: 'Created' }, 400: { description: 'Name and valid parent category are required' }, 404: { description: 'Owned category not found' } },
      },
    },
    '/api/v1/vendor/create/coupon': {
      post: {
        tags: ['Coupons'],
        summary: 'Create coupon',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['code', 'discountType', 'discountValue'], properties: { code: { type: 'string', minLength: 1 }, discountType: { type: 'string', enum: ['percent', 'fixed'] }, discountValue: { type: 'number', minimum: 0, exclusiveMinimum: true, description: 'Must be greater than zero; percent discounts cannot exceed 100.' }, minPurchase: { type: 'number', minimum: 0, default: 0 } } } } },
        },
        responses: { 201: { description: 'Created' }, 400: { description: 'Invalid coupon data' }, 409: { description: 'Coupon already exists' } },
      },
    },
    '/api/v1/vendor/products/create': {
      post: {
        tags: ['Vendor products'],
        summary: 'Create product for review',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'multipart/form-data': { schema: { type: 'object', required: ['title', 'price', 'category', 'subCategory'], properties: { title: { type: 'string' }, description: { type: 'string' }, shortDescription: { type: 'string' }, price: { type: 'number', minimum: 0 }, discountPrice: { type: 'number', minimum: 0, default: 0 }, stock: { type: 'integer', minimum: 0, default: 0 }, category: { type: 'string' }, subCategory: { type: 'string' }, mainImageIndex: { type: 'integer', minimum: 0, default: 0 }, images: { type: 'array', maxItems: 8, items: { type: 'string', format: 'binary' } } } } } },
        },
        responses: { 201: { description: 'Created' }, 400: { description: 'Invalid product details or category' } },
      },
    },
    '/api/v1/vendor/products/all': {
      get: {
        tags: ['Vendor products'],
        summary: 'List approved products',
        parameters: [
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'subCategory', in: 'query', schema: { type: 'string' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
        ],
        responses: { 200: { description: 'Products and pagination details' } },
      },
    },
    '/api/v1/vendor/products/category/{categoryId}': {
      get: {
        tags: ['Vendor products'],
        summary: 'List products by category',
        parameters: [
          { name: 'categoryId', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'subCategory', in: 'query', schema: { type: 'string' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
        ],
        responses: { 200: { description: 'Products and pagination details' } },
      },
    },
    '/api/v1/vendor/products/subcategory/{subcategoryId}': {
      get: {
        tags: ['Vendor products'],
        summary: 'List products by subcategory',
        parameters: [
          { name: 'subcategoryId', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
        ],
        responses: { 200: { description: 'Products and pagination details' } },
      },
    },
    '/api/v1/vendor/products/owner/{ownerId}': {
      get: { tags: ['Vendor products'], summary: 'List products by owner', security: [{ bearerAuth: [] }], parameters: [{ name: 'ownerId', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Products' } } },
    },
    '/api/v1/vendor/products/{id}': {
      get: { tags: ['Vendor products'], summary: 'Get product by ID or slug', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Product' }, 404: { description: 'Not found' } } },
      delete: { tags: ['Vendor products'], summary: 'Delete product', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Deleted' } } },
    },
    '/api/v1/vendor/products/update/{id}': {
      post: {
        tags: ['Vendor products'],
        summary: 'Update product fields and add/remove images',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: { 'multipart/form-data': { schema: { type: 'object', properties: { title: { type: 'string' }, description: { type: 'string' }, shortDescription: { type: 'string' }, price: { type: 'number', minimum: 0 }, discountPrice: { type: 'number', minimum: 0 }, stock: { type: 'integer', minimum: 0 }, category: { type: 'string' }, subCategory: { type: 'string' }, mainImageIndex: { type: 'integer', minimum: 0 }, removeImageIndexes: { oneOf: [{ type: 'array', items: { type: 'integer', minimum: 0 } }, { type: 'string', description: 'JSON array or comma-separated image indexes' }] }, images: { type: 'array', maxItems: 8, items: { type: 'string', format: 'binary' } } } } } },
        },
        responses: { 200: { description: 'Updated product' }, 400: { description: 'Invalid fields or image indexes' }, 404: { description: 'Product not found' } },
      },
    },
    '/api/v1/vendor/products/bulk': {
      post: {
        tags: ['Vendor products'],
        summary: 'Import products from an Excel spreadsheet',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'multipart/form-data': { schema: { type: 'object', required: ['file'], properties: { file: { type: 'string', format: 'binary', description: 'XLSX spreadsheet with product fields' } } } } },
        },
        responses: { 201: { description: 'Import results, including skipped row count' }, 400: { description: 'No spreadsheet selected' } },
      },
    },
    '/api/v1/vendor/products/bulk/save': {
      post: {
        tags: ['Vendor products'],
        summary: 'Export owned products to Excel',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'XLSX file',
            content: {
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
                schema: { type: 'string', format: 'binary' },
              },
            },
          },
        },
      },
    },
    '/api/v1/admin/dashboard': {
      get: { tags: ['Administration'], summary: 'Admin dashboard', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Dashboard' } } },
    },
    '/api/v1/admin/all-users': {
      get: {
        tags: ['Administration'],
        summary: 'List users',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'status', in: 'query', schema: { type: 'string', enum: ['active', 'suspended'] } }],
        responses: { 200: { description: 'Users' } },
      },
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
    '/api/v1/admin/user/{id}/category': {
      get: { tags: ['Administration'], summary: 'List categories by owner', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Categories' } } },
    },
    '/api/v1/admin/update/{id}': {
      post: {
        tags: ['Administration'],
        summary: 'Update user fields',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', properties: { username: { type: 'string' }, email: { type: 'string', format: 'email' }, role: { type: 'string', enum: ['user', 'vendor', 'admin'] }, status: { type: 'string', enum: ['active', 'suspended'] }, isVerified: { type: 'boolean' } } } } },
        },
        responses: { 200: { description: 'Updated user' }, 400: { description: 'Invalid user fields' }, 404: { description: 'User not found' } },
      },
    },
    '/api/v1/admin/delete/{id}': {
      delete: { tags: ['Administration'], summary: 'Delete user', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Deleted' } } },
    },
    '/api/v1/admin/categories': {
      get: { tags: ['Administration'], summary: 'List categories', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Categories' } } },
    },
    '/api/v1/admin/update-category/{id}': {
      post: {
        tags: ['Administration'],
        summary: 'Update category name or status',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', minProperties: 1, properties: { name: { type: 'string' }, status: { type: 'string', enum: ['active', 'pending', 'reject'] } } } } },
        },
        responses: { 200: { description: 'Updated category' }, 400: { description: 'Invalid category fields' }, 404: { description: 'Category not found' } },
      },
    },
    '/api/v1/admin/delete-category/{id}': {
      post: { tags: ['Administration'], summary: 'Delete category', security: [{ bearerAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Deleted' } } },
    },
    '/api/v1/admin/products/{id}/status': {
      patch: {
        tags: ['Administration'],
        summary: 'Approve, reject, or return product to pending',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['status'], properties: { status: { type: 'string', enum: ['pending', 'approved', 'rejected'] } } } } },
        },
        responses: { 200: { description: 'Updated product' }, 400: { description: 'Invalid status' }, 404: { description: 'Product not found' } },
      },
    },
  },
}

for (const pathItem of Object.values(apiDocumentation.paths)) {
  for (const operation of Object.values(pathItem)) {
    for (const [status, response] of Object.entries(operation.responses || {})) {
      if (!response.content) {
        const responseSchema = status.startsWith('2') ? 'ApiSuccess' : 'ApiError'
        response.content = {
          'application/json': {
            schema: { $ref: `#/components/schemas/${responseSchema}` },
          },
        }
      }
    }
  }
}

module.exports = apiDocumentation
