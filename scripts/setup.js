// One-command setup script for AI Student Assistant
// Run with: pnpm setup

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname);

function run(cmd, cwd = rootDir) {
  console.log(`\n$ ${cmd}`);
  execSync(cmd, { stdio: 'inherit', cwd });
}

function fileExists(relPath) {
  return fs.existsSync(path.resolve(rootDir, relPath));
}

function copyIfMissing(src, dest) {
  if (!fileExists(dest)) {
    fs.copyFileSync(path.resolve(rootDir, src), path.resolve(rootDir, dest));
    console.log(`✓ Created ${dest}`);
  } else {
    console.log(`- ${dest} already exists, skipping`);
  }
}

try {
  console.log('=== AI Student Assistant - Development Environment Setup ===\n');

  // Step 1: Install dependencies
  console.log('\n[1/6] Installing dependencies...');
  run('pnpm install');

  // Step 2: Copy env files if missing
  console.log('\n[2/6] Setting up environment files...');
  copyIfMissing('.env.example', '.env');
  copyIfMissing('apps/api/.env.example', 'apps/api/.env');
  copyIfMissing('apps/web/.env.example', 'apps/web/.env');

  // Step 3: Generate Prisma client
  console.log('\n[3/6] Generating Prisma client...');
  run('pnpm db:generate');

  // Step 4: Run database migrations
  console.log('\n[4/6] Running database migrations...');
  run('pnpm db:migrate');

  // Step 5: Seed development data
  console.log('\n[5/6] Seeding development data...');
  run('pnpm db:seed');

  // Step 6: Validate environment
  console.log('\n[6/6] Validating environment...');
  run('node scripts/validate-env.js');

  console.log('\n=== Setup Complete! ===');
  console.log('\nNext steps:');
  console.log('  - Add your GROQ_API_KEY to .env files');
  console.log('  - Start development: pnpm dev');
  console.log('  - API: http://localhost:4000');
  console.log('  - Web: http://localhost:3000');
  console.log('\nFor database operations:');
  console.log('  - Reset DB: node scripts/reset-db.js');
  console.log('  - Start Docker: docker-compose up -d');

} catch (err) {
  console.error('\n✗ Setup failed:', err.message);
  process.exit(1);
}
