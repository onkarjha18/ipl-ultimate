import { createServer } from './app';
import { config } from './config';
import { logger } from './logger';

const { httpServer } = createServer();

httpServer.listen(config.port, () => {
  logger.info('server.started', {
    port: config.port,
    nodeEnv: config.nodeEnv,
    clientOrigin: config.clientOrigin,
    authMode: config.isSupabaseConfigured ? 'supabase' : 'local_dev',
  });
});

function shutdown(signal: string) {
  logger.info('server.shutting_down', { signal });
  httpServer.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
