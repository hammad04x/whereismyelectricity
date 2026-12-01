const { NextResponse } = require('next/server');
const { AppError, ValidationError } = require('./errors');

function successResponse(data = null, message = 'Success', statusCode = 200, meta = null) {
  let status = 200;
  let metadata = meta;

  if (typeof statusCode === 'object' && statusCode !== null) {
    metadata = statusCode;
    status = 200;
  } else if (typeof statusCode === 'number') {
    status = statusCode;
  }

  const payload = {
    success: true,
    message,
    data,
  };
  if (metadata) {
    payload.meta = metadata;
  }
  return NextResponse.json(payload, { status });
}

function errorResponse(error, fallbackStatus = 500) {
  console.error('[API Error]', error);

  if (error instanceof ValidationError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        errors: error.errors || [],
      },
      { status: error.statusCode || 422 }
    );
  }

  if (error instanceof AppError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        ...(error.errors ? { errors: error.errors } : {}),
      },
      { status: error.statusCode || (typeof fallbackStatus === 'number' ? fallbackStatus : 500) }
    );
  }

  // Handle Zod Error if directly thrown
  if (error && error.name === 'ZodError') {
    const formattedErrors = error.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return NextResponse.json(
      {
        success: false,
        message: 'Validation failed.',
        errors: formattedErrors,
      },
      { status: 422 }
    );
  }

  const statusCode =
    error && typeof error.statusCode === 'number'
      ? error.statusCode
      : typeof fallbackStatus === 'number'
      ? fallbackStatus
      : 500;

  const message =
    statusCode < 500 && error && error.message
      ? error.message
      : 'An internal server error occurred. Please try again later.';

  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status: statusCode }
  );
}

module.exports = {
  successResponse,
  errorResponse,
};

