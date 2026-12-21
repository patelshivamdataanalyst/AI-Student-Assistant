// Environment variable validation script
// Run with: node scripts/validate-env.js

const fs = require('fs');
const path = require('path');

const REQUIRED_VARS = [
  { name: 'DATABASE_URL', required: true, example: 'postgresql://user:pass@localhost:5432/asa_student_assistant' },
  { name: 'GROQ_API_KEY', required: true, example: 'gsk_...' },
];

const OPTIONAL_VARS = [
  { name: 'PORT', default: '4000', example: '4000' },
  { name: 'NODE_ENV', default: 'development', example: 'development' },
  { name: 'AI_PROVIDER', default: 'groq', example: 'groq' },
  { name: 'AI_ENABLED', default: 'true', example: 'true' },
  { name: 'GROQ_MODEL', default: 'llama-3.1-70b-versatile', example: 'llama-3.1-70b-versatile' },
  { name: 'GROQ_BASE_URL', default: 'https://api.groq.com/openai/v1', example: 'https://api.groq.com/openai/v1' },
  { name: 'CORS_ORIGIN', default: 'http://localhost:3000', example: 'http://localhost:3000' },
  { name: 'VITE_API_URL', default: 'http://localhost:4000', example: 'http://localhost:4000' },
];

let errors = [];
let warnings = [];

// Check root .env
const rootEnvPath = path.resolve(__dirname, '..', '.env');
const apiEnvPath = path.resolve(__dirname, '..', 'apps', 'api', '.env');
const webEnvPath = path.resolve(__dirname, '..', 'apps', 'web', '.env');

function checkEnvFile(envPath, label) {
  if (!fs.existsSync(envPath)) {
    warnings.push(`${label}: .env not found at ${envPath}. Copy from .env.example.`);
    return;
  }
  const content = fs.readFileSync(envPath, 'utf-8');
  const lines = content.split('\n').filter(l => l.trim() && !l.startsWith('#'));
  const setVars = new Set();
  lines.forEach(line => {
    const match = line.match(/^([A-Z_]+)=/);
    if (match) setVars.add(match[1]);
  });

  REQUIRED_VARS.forEach(({ name, example }) => {
    if (!setVars.has(name)) {
      errors.push(`${label}: Missing required variable ${name} (e.g., ${example})`);
    }
  });
}

// Check root .env
checkEnvFile(rootEnvPath, 'Root');

// Check API .env
checkEnvFile(apiEnvPath, 'API');

// Check Web .env
checkEnvFile(webEnvPath, 'Web');

// Report
if (errors.length > 0) {
  console.error('ERROR - Environment validation failed:');
  errors.forEach(e => console.error(`  ✗ ${e}`));
  process.exit(1);
}

if (warnings.length > 0) {
  console.warn('WARNING - Environment validation warnings:');
  warnings.forEach(w => console.warn(`  ! ${w}`));
}

console.log('✓ Environment validation passed');
OPTIONAL_VARS.forEach(({ name, default: def }) => {
  console.log(`  ${name}: ${def} (default)`);
});
