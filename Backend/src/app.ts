import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import httpStatus from 'http-status';
import path from 'path';
import config from './config';
import globalErrorHandler from './app/middlewares/globalErrorHandler';
import router from './app/routes';

const app: Application = express();

// Behind a reverse proxy / load balancer, set TRUST_PROXY so rate limiting sees real client IPs.
app.set('trust proxy', config.trust_proxy);
app.disable('x-powered-by');

app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients (no Origin header) and explicitly listed origins only.
      if (!origin || config.cors_origins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    maxAge: 600,
  }),
);

const apiLimiter = rateLimit({
  windowMs: config.rate_limit.window_ms,
  limit: config.rate_limit.max,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

app.use(express.json({ limit: config.body_limit }));
app.use(express.urlencoded({ extended: true, limit: config.body_limit }));

app.get('/', (_req: Request, res: Response) => {
  res.json({ message: 'The server is running...' });
});

app.use('/api/v1', apiLimiter, router);
app.use('/upload', express.static(path.join(__dirname, 'app', 'upload')));

// 404 for unknown routes, then the single error handler. Order matters in Express.
app.use((req: Request, res: Response, _next: NextFunction) => {
  res.status(httpStatus.NOT_FOUND).json({
    success: false,
    message: 'API NOT FOUND!',
    errorDetails: {
      path: req.originalUrl,
      message: 'Your requested path is not found!',
    },
  });
});

app.use(globalErrorHandler);

export default app;
