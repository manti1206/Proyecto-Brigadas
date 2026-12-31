const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const serverDir = path.join(__dirname, '..');

function collectJsFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules') continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectJsFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      results.push(fullPath);
    }
  }
  return results;
}

const files = collectJsFiles(serverDir);
for (const file of files) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

const { createApp } = require('../server');
const app = createApp();
const stack = app.router ? app.router.stack : app._router.stack;

if (!Array.isArray(stack) || stack.length === 0) {
  throw new Error('Express app did not register any middleware or routes');
}

console.log(`✅ Backend smoke check OK (${files.length} archivos verificados, ${stack.length} capas Express).`);
