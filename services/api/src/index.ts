import express from 'express';
import cors from 'cors';
import { config } from './config';
import aiRoutes from './routes/ai';
import issuesRoutes from './routes/issues';

const app = express();

app.use(cors({
  origin: config.cors.origin,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/ai', aiRoutes);
app.use('/api/issues', issuesRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'asa-api' });
});

app.use((_req, res) => {
  res.status(404).json({ error: 'Not Found', message: 'Route not found', statusCode: 404 });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal Server Error', message: 'An unexpected error occurred', statusCode: 500 });
});

app.listen(config.port, () => {
  console.log(`🚀 API server running on http://localhost:${config.port}`);
  console.log(`   AI Provider: ${config.ai.provider} (${config.ai.enabled ? 'enabled' : 'disabled'})`);
  if (config.ai.provider === 'groq') {
    console.log(`   Groq Model: ${config.ai.groq.model}`);
  }
});

export default app;