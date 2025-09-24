// Build script: copia recursivamente src -> lib preservando estructura
const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '../src');
const libDir = path.join(__dirname, '../lib');

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.copyFileSync(src, dest);
  }
}

// Limpiar lib si existe
if (fs.existsSync(libDir)) {
  fs.rmSync(libDir, { recursive: true, force: true });
}
fs.mkdirSync(libDir);

copyRecursive(srcDir, libDir);
console.log('Build completado: src -> lib (recursivo)');
