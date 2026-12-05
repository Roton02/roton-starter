import express from 'express';

// Modules are registered here by `npm run generate-module -- <name>`.
// The generator inserts lines between the markers below; keep the markers.

// @module-imports
import { exampleRoutes } from '../modules/example/example.routes';
const router = express.Router();

const moduleRoutes: { path: string; route: express.Router }[] = [
  // @module-routes
  { path: '/examples', route: exampleRoutes },
];

moduleRoutes.forEach(({ path, route }) => router.use(path, route));

export default router;
