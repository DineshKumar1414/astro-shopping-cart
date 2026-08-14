export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'PRODUCT_NOT_FOUND'
  | 'CART_NOT_FOUND'
  | 'CART_ITEM_NOT_FOUND'
  | 'INVALID_QUANTITY'
  | 'INSUFFICIENT_STOCK'
  | 'PRODUCT_ALREADY_EXISTS'
  | 'INTERNAL_SERVER_ERROR';

interface ErrorResponseBody {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
  };
}

interface SuccessResponseBody<T> {
  success: true;
  data: T;
}

export class ApiError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public statusCode: number = 400,
  ) {
    super(message);
  }
}

export function getErrorResponse(error: unknown): {
  status: number;
  body: ErrorResponseBody;
} {
  if (error instanceof ApiError) {
    return {
      status: error.statusCode,
      body: {
        success: false,
        error: {
          code: error.code,
          message: error.message,
        },
      },
    };
  }

  if (error instanceof Error) {
    const message = error.message || 'Internal server error';

    // Map common error messages to error codes
    if (message.includes('Product not found')) {
      return {
        status: 404,
        body: {
          success: false,
          error: {
            code: 'PRODUCT_NOT_FOUND',
            message: 'Product does not exist',
          },
        },
      };
    }

    if (message.includes('Cart not found')) {
      return {
        status: 404,
        body: {
          success: false,
          error: {
            code: 'CART_NOT_FOUND',
            message: 'Cart does not exist',
          },
        },
      };
    }

    if (message.includes('Item not found')) {
      return {
        status: 404,
        body: {
          success: false,
          error: {
            code: 'CART_ITEM_NOT_FOUND',
            message: 'Cart item does not exist',
          },
        },
      };
    }

    if (message.includes('Quantity') || message.includes('quantity')) {
      return {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'INVALID_QUANTITY',
            message: 'Quantity must be a positive integer',
          },
        },
      };
    }

    if (message.includes('stock') || message.includes('Stock') || message.includes('units are available')) {
      return {
        status: 409,
        body: {
          success: false,
          error: {
            code: 'INSUFFICIENT_STOCK',
            message: message.includes('units are available') ? message : 'Insufficient stock available',
          },
        },
      };
    }

    // Default validation error
    return {
      status: 400,
      body: {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message,
        },
      },
    };
  }

  return {
    status: 500,
    body: {
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
      },
    },
  };
}

export function successResponse<T>(data: T): SuccessResponseBody<T> {
  return {
    success: true,
    data,
  };
}
