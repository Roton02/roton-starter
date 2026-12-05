import { Server as HttpServer, createServer } from 'http';
import app from './app';
import config from './config';
import prisma from './app/utils/prisma';

const SHUTDOWN_TIMEOUT_MS = 10_000;

const start = () => {
  const server: HttpServer = createServer(app);
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;

  server.listen(config.port, () => {
    console.log(`Server is running on port ${config.port} (${config.env})`);
  });

  let shuttingDown = false;
  const shutdown = (reason: string, exitCode: number) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Shutting down: ${reason}`);

    const forceExit = setTimeout(() => process.exit(exitCode), SHUTDOWN_TIMEOUT_MS);
    forceExit.unref();

    server.close(async () => {
      try {
        await prisma.$disconnect();
      } finally {
        process.exit(exitCode);
      }
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM', 0));
  process.on('SIGINT', () => shutdown('SIGINT', 0));
  process.on('unhandledRejection', reason => {
    console.error('Unhandled promise rejection:', reason);
    shutdown('unhandledRejection', 1);
  });
  process.on('uncaughtException', error => {
    console.error('Uncaught exception:', error);
    shutdown('uncaughtException', 1);
  });
};

start();
