const fs = require('fs');
const path = require('path');

function loadGeneratedWhitelist(options = {}) {
  const debug = !!options.debug;
  const file = path.join(process.cwd(), 'generated-whitelist.json');
  if (fs.existsSync(file)) {
    try {
      const json = JSON.parse(fs.readFileSync(file, 'utf-8'));
      if (Array.isArray(json.features)) {
        console.log(`[babel-baseline-preset] Cargando whitelist generada (${json.count || json.features.length} features)`);
        return new Set(json.features);
      }
    } catch (e) {
      console.warn('[babel-baseline-preset] Error leyendo generated-whitelist.json:', e.message);
    }
  }
  try {
    const corePkgPath = require.resolve('core-js/package.json');
    const coreRoot = path.dirname(corePkgPath);
    const modulesDir = path.join(coreRoot, 'modules');
    const coreFiles = fs.existsSync(modulesDir)
      ? fs.readdirSync(modulesDir)
          .filter(f => f.startsWith('es.') && f.endsWith('.js'))
          .map(f => f.replace(/\.js$/, ''))
          .filter(f => !f.startsWith('esnext.'))
      : [];
    if (!coreFiles.length) {
      console.warn('[babel-baseline-preset] No se encontraron módulos core-js es.* para whitelist.');
      return new Set();
    }
    console.log(`[babel-baseline-preset] Whitelist derivada desde core-js (${coreFiles.length} features)`);
    if (debug) console.log('[babel-baseline-preset] (debug) ejemplos:', coreFiles.slice(0, 15));
    return new Set(coreFiles);
  } catch (e) {
    console.warn('[babel-baseline-preset] No se pudo derivar whitelist desde core-js:', e.message);
    return new Set();
  }
}

module.exports = { loadGeneratedWhitelist };
