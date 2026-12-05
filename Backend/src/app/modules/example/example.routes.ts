import express from 'express';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { exampleControllers } from './example.controller';
import { exampleValidation } from './example.validation';

const router = express.Router();

// Every route requires a valid access token by default.
// Use auth('ADMIN') (or another role) to restrict a route further, or remove auth() to make it public.
router.post(
  '/',
  auth(),
  validateRequest(exampleValidation.createExampleSchema),
  exampleControllers.createExample,
);
router.get(
  '/',
  auth(),
  validateRequest(exampleValidation.listExamplesSchema),
  exampleControllers.getAllExamples,
);
router.get(
  '/:id',
  auth(),
  validateRequest(exampleValidation.getExampleSchema),
  exampleControllers.getExampleById,
);
router.patch(
  '/:id',
  auth(),
  validateRequest(exampleValidation.updateExampleSchema),
  exampleControllers.updateExample,
);
router.delete(
  '/:id',
  auth(),
  validateRequest(exampleValidation.getExampleSchema),
  exampleControllers.deleteExample,
);

export const exampleRoutes = router;
