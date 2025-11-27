// 构建后修复路径脚本
// 确保 index.html 中的资源路径使用相对路径

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distPath = path.join(__dirname, 'dist', 'index.html');

if (fs.existsSync(distPath)) {
  let content = fs.readFileSync(distPath, 'utf8');
  
  // 将绝对路径改为相对路径
  content = content.replace(/src="\/assets\//g, 'src="./assets/');
  content = content.replace(/href="\/assets\//g, 'href="./assets/');
  content = content.replace(/href="\/vite\.svg"/g, 'href="./vite.svg"');
  
  fs.writeFileSync(distPath, content, 'utf8');
  console.log('✓ Fixed paths in index.html');
} else {
  console.log('⚠ index.html not found');
}

