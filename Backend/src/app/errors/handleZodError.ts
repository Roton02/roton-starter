import { ZodError } from 'zod';
import { TErrorDetails, TGenericErrorResponse } from '../interface/error';

const handleZodError = (err: ZodError): TGenericErrorResponse => {
  const issues = err.issues.map(issue => ({
    // e.g. ["body", "name"] -> "body.name"
    path: issue.path.map(String).join('.'),
    message: issue.message,
  }));

  const errorDetails: TErrorDetails = { issues };
  const message = issues.map(issue => `${issue.path}: ${issue.message}`).join('. ');

  return {
    statusCode: 400,
    message: message || 'Validation error',
    errorDetails,
  };
};

export default handleZodError;
