import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

// Validates { body, query, params } against a zod object schema.
// On success the parsed (trimmed / coerced / stripped) values replace the originals.
const validateRequest =
  (schema: z.ZodType) => async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const parsed = (await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      })) as { body?: unknown; query?: unknown; params?: unknown };

      if (parsed.body !== undefined) req.body = parsed.body;
      if (parsed.query !== undefined) req.query = parsed.query as Request['query'];
      if (parsed.params !== undefined) req.params = parsed.params as Request['params'];

      return next();
    } catch (err) {
      next(err);
    }
  };

export default validateRequest;
