import fs from 'node:fs';
import path from 'node:path';

const assetsIgnorePath = path.resolve('dist', '.assetsignore');

fs.writeFileSync(assetsIgnorePath, '_worker.js\n');
