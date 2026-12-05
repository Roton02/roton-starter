// Run in a child process with NODE_ENV=production, because config reads it at import time.
import express from 'express';
import globalErrorHandler from '../../src/app/middlewares/globalErrorHandler';

const app = express();
app.get('/crash', () => {
  throw new Error('secret database password is hunter2');
});
app.use(globalErrorHandler);

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const res = await fetch(`http://127.0.0.1:${port}/crash`);
  console.log(JSON.stringify({ status: res.status, body: await res.json() }));
  server.close();
});
