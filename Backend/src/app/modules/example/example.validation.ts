import { z } from 'zod';

// MongoDB ObjectId: 24 hex characters. Validating it here avoids a database error on bad ids.
const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid id');

// TODO: replace the example fields with the real ones from prisma/schema/example.prisma
export const createExampleSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(1).max(200),
    })
    .strict(),
});

export const updateExampleSchema = z.object({
  params: z.object({ id: objectId }),
  body: z
    .object({
      name: z.string().trim().min(1).max(200).optional(),
    })
    .strict()
    .refine(data => Object.keys(data).length > 0, 'Provide at least one field to update'),
});

export const getExampleSchema = z.object({
  params: z.object({ id: objectId }),
});

export const listExamplesSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  }),
});

export const exampleValidation = {
  createExampleSchema,
  updateExampleSchema,
  getExampleSchema,
  listExamplesSchema,
};
