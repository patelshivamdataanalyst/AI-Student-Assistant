// Database reset script
// Run with: node scripts/reset-db.js

const { execSync } = require('child_process');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');

function run(cmd, cwd = rootDir) {
  console.log(`$ ${cmd}`);
  execSync(cmd, { stdio: 'inherit', cwd });
}

try {
  console.log('Resetting database...');
  
  // Drop and recreate the database
  run('npx prisma migrate reset --force --skip-seed', path.join(rootDir, 'packages', 'db'));
  
  // Run migrations
  run('npx prisma migrate deploy', path.join(rootDir, 'packages', 'db'));
  
  // Generate Prisma client
  run('npx prisma generate', path.join(rootDir, 'packages', 'db'));
  
  // Seed the database
  run('npx tsx prisma/seed.ts', path.join(rootDir, 'packages', 'db'));
  
  console.log('✓ Database reset complete');
} catch (err) {
  console.error('✗ Database reset failed:', err.message);
  process.exit(1);
}
