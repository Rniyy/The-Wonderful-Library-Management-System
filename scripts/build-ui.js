'use strict';
// Builds the Angular front end and copies it into public/ (replacing the old files).
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const frontend = path.join(root, 'frontend');
const run = (cmd) => execSync(cmd, { cwd: frontend, stdio: 'inherit' });

if (!fs.existsSync(path.join(frontend, 'node_modules'))) run('npm install');
run('npx ng build');

const out = path.join(frontend, 'dist', 'library-ui', 'browser');
const pub = path.join(root, 'public');
fs.rmSync(pub, { recursive: true, force: true });
fs.cpSync(out, pub, { recursive: true });
console.log('Front end copied to public/. Run: npm start');
