# AI Student Assistant (ASA) - Development Guide

## Project Structure

```
├── services/
│   ├── api/           # Backend API (Node.js/Express/TypeScript)
│   │   ├── src/
│   │   │   ├── config/         # Configuration
│   │   │   ├── routes/         # API routes
│   │   │   ├── services/       # Business logic (Groq, Conversation)
│   │   │   ├── types/          # TypeScript types
│   │   │   └── index.ts        # Entry point
│   │   ├── tests/              # Vitest tests
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── web/           # Frontend (React/TypeScript/Vite)
│       ├── src/
│       │   ├── components/     # React components
│       │   ├── pages/          # Page components
│       │   ├── services/       # API client
│       │   ├── types/          # TypeScript types
│       │   ├── hooks/          # Custom hooks
│       │   ├── App.tsx         # Main app
│       │   └── main.tsx        # Entry point
│       ├── tests/              # Vitest tests
│       ├── package.json
│       ├── tsconfig.json
│       └── vite.config.ts
└── CLAUDE.md          # This file
```

## Local Development

### Prerequisites
- Node.js 20+
- Groq API key (get from https://console.groq.com)

### Setup

1. **API Service**
   ```bash
   cd services/api
   cp .env.example .env
   # Edit .env and add your GROQ_API_KEY
   npm install
   npm run dev  # Runs on http://localhost:4000
   ```

2. **Web Service**
   ```bash
   cd services/web
   npm install
   npm run dev  # Runs on http://localhost:3000
   ```

### Ports
- API: 4000
- Web: 3000 (proxies /api to API service)

## Available Scripts

### API
- `npm run dev` - Start development server with hot reload
- `npm run build` - Compile TypeScript
- `npm start` - Run production build
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run typecheck` - TypeScript type checking

### Web
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run typecheck` - TypeScript type checking

## API Endpoints

### Chat
- `POST /api/ai/chat/conversations` - Create new conversation
- `POST /api/ai/chat/conversations/:id/messages` - Send message (supports streaming with `stream: true`)
- `GET /api/ai/chat/conversations/:id` - Get conversation
- `DELETE /api/ai/chat/conversations/:id` - Delete conversation

### Summarization
- `POST /api/ai/summarize` - Summarize text
  - Body: `{ text: string, maxLength?: number, style?: 'concise'|'detailed'|'bullet-points' }`

### Question Generation
- `POST /api/ai/generate-questions` - Generate MCQs
  - Body: `{ topic: string, count?: number, notes?: string, difficulty?: 'easy'|'medium'|'hard' }`

### Health
- `GET /api/ai/health` - Health check

## Environment Variables

### API (.env)
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| PORT | No | 4000 | Server port |
| NODE_ENV | No | development | Environment |
| AI_PROVIDER | No | groq | AI provider |
| AI_ENABLED | No | true | Enable AI features |
| GROQ_API_KEY | **Yes** | - | Groq API key |
| GROQ_MODEL | No | llama-3.1-70b-versatile | Groq model |
| GROQ_BASE_URL | No | https://api.groq.com/openai/v1 | Groq API base URL |
| CORS_ORIGIN | No | http://localhost:3000 | CORS origin |

## Testing

### Run all tests
```bash
cd services/api && npm test
cd services/web && npm test
```

### Test Coverage
```bash
cd services/api && npm run test:coverage
cd services/web && npm run test:coverage
```

## Groq Rate Limits
- See: https://console.groq.com/docs/rate-limits
- Default: 30 requests/minute, 6000 tokens/minute
- Handle 429 responses with Retry-After header

## Deployment

### Build
```bash
cd services/api && npm run build
cd services/web && npm run build
```

### Docker (optional)
Create Dockerfiles for each service and use docker-compose.

## Code Style
- TypeScript strict mode
- ESLint with TypeScript rules
- Prettier for formatting (add if needed)
- Conventional commits

## Troubleshooting

### API Key Issues
- Ensure GROQ_API_KEY is set in .env
- Check Groq dashboard for key validity and quota

### CORS Errors
- Ensure CORS_ORIGIN matches web dev server URL
- Check proxy configuration in vite.config.ts

### Streaming Issues
- Ensure `stream: true` in request body
- Check for proper SSE handling on frontend
- Verify no buffering proxies in between

## Dependencies

### API
- express - Web framework
- groq-sdk - Groq API client
- zod - Validation (available for future use)
- uuid - Unique IDs
- cors - CORS handling
- dotenv - Environment variables

### Web
- react - UI library
- react-router-dom - Routing
- vite - Build tool
- vitest - Testing

## Feature Flags
- `AI_ENABLED=false` - Disable all AI endpoints (returns 503)
- `AI_PROVIDER` - Switch provider (currently only groq supported)