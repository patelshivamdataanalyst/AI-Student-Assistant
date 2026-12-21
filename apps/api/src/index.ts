import express from 'express';
import cors from 'cors';
import { config } from './config';
import aiRoutes from './routes/ai';
import { connectDatabase, checkDatabaseHealth, prisma } from '@asa/db';
import { AppError } from '@asa/types';

const app = express();

app.use(cors({
  origin: config.cors.origin,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check with database
app.get('/health', async (_req, res) => {
  const dbHealthy = await checkDatabaseHealth();
  res.json({
    status: dbHealthy ? 'ok' : 'degraded',
    service: 'asa-api',
    database: dbHealthy ? 'connected' : 'disconnected',
  });
});

app.get('/api/ai/health', async (_req, res) => {
  const dbHealthy = await checkDatabaseHealth();
  res.json({
    status: dbHealthy ? 'ok' : 'error',
    ai: config.ai.enabled ? 'enabled' : 'disabled',
    provider: config.ai.provider,
    groqConfigured: !!config.ai.groq.apiKey,
    database: dbHealthy ? 'connected' : 'disconnected',
  });
});

app.use('/api/ai', aiRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'Not Found', message: 'Route not found', statusCode: 404 });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.name,
      message: err.message,
      statusCode: err.statusCode,
      code: err.code,
    });
  }

  res.status(500).json({ error: 'Internal Server Error', message: 'An unexpected error occurred', statusCode: 500 });
});

// Initialize database and start server
async function startServer() {
  try {
    await connectDatabase();
    console.log('✅ Database connected');

    app.listen(config.port, () => {
      console.log(`🚀 API server running on http://localhost:${config.port}`);
      console.log(`   AI Provider: ${config.ai.provider} (${config.ai.enabled ? 'enabled' : 'disabled'})`);
      if (config.ai.provider === 'groq') {
        console.log(`   Groq Model: ${config.ai.groq.model}`);
      }
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

startServer();

export default app;