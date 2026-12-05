import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { ErrorRequestHandler } from 'express';
import httpStatus from 'http-status';
import { ZodError } from 'zod';
import config from '../../config';
import AppError from '../errors/AppError';
import handleZodError from '../errors/handleZodError';

type TErrorBody = {
  success: false;
  message: string;
  errorDetails?: Record<string, unknown>;
};

// One place that turns every error into a response.
// Stacks, raw Prisma metadata and internal messages are only returned outside production.
const globalErrorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  let statusCode: number = httpStatus.INTERNAL_SERVER_ERROR;
  let message = 'Something went wrong!';
  let errorDetails: Record<string, unknown> | undefined;
  // True only for messages written here, which are safe to show. Raw error text is never exposed in production.
  let messageIsSafe = false;

  if (err instanceof ZodError) {
    const simplified = handleZodError(err);
    statusCode = simplified.statusCode;
    message = simplified.message;
    errorDetails = simplified.errorDetails;
  } else if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err instanceof PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        statusCode = httpStatus.CONFLICT;
        message = 'A record with this value already exists.';
        break;
      case 'P2003':
        statusCode = httpStatus.BAD_REQUEST;
        message = 'A related record does not exist.';
        break;
      case 'P2025':
        statusCode = httpStatus.NOT_FOUND;
        message = 'Record not found.';
        break;
      default:
        // Unknown database failures are server errors, not client errors.
        statusCode = httpStatus.INTERNAL_SERVER_ERROR;
        message = 'Database request failed.';
    }
    errorDetails = { code: err.code };
  } else if (err?.name === 'PrismaClientInitializationError') {
    // The database is unreachable or misconfigured. Tell clients it is temporary.
    statusCode = httpStatus.SERVICE_UNAVAILABLE;
    message = 'Database is unavailable. Please try again shortly.';
    messageIsSafe = true;
  } else if (err?.name === 'PrismaClientValidationError') {
    statusCode = httpStatus.BAD_REQUEST;
    message = 'Invalid data for the database operation.';
  } else if (err?.name === 'TokenExpiredError') {
    statusCode = httpStatus.UNAUTHORIZED;
    message = 'Token has expired.';
  } else if (err?.name === 'JsonWebTokenError' || err?.name === 'NotBeforeError') {
    statusCode = httpStatus.UNAUTHORIZED;
    message = 'Invalid token.';
  } else if (err?.type === 'entity.parse.failed') {
    statusCode = httpStatus.BAD_REQUEST;
    message = 'Malformed JSON body.';
  } else if (err?.type === 'entity.too.large') {
    statusCode = httpStatus.REQUEST_ENTITY_TOO_LARGE;
    message = 'Request body is too large.';
  }

  // Unexpected errors are logged on the server, never sent to the client in production.
  if (statusCode >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, err);
  }
  if (statusCode >= 500 && !messageIsSafe) {
    if (config.isProduction) {
      message = 'Something went wrong!';
    } else if (err instanceof Error) {
      message = err.message;
      errorDetails = { name: err.name, stack: err.stack };
    }
  }

  const body: TErrorBody = { success: false, message, errorDetails };
  res.status(statusCode).json(body);
};

export default globalErrorHandler;
