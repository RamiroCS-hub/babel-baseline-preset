#!/usr/bin/env node
/**
 * Genera una whitelist dinámica tomando la intersección entre:
 *  - Módulos de core-js (carpeta core-js/modules)
 *  - Plugins disponibles de @babel/preset-env (data interna)
 */
const fs = require('fs');
const path = require('path');

function loadCoreJsModules() {
  const modulesDir = path.join(process.cwd(), 'node_modules', 'core-js', 'modules');
  if (!fs.existsSync(modulesDir)) return new Set();
  const files = fs.readdirSync(modulesDir).filter(f => f.startsWith('es.'));
  return new Set(files.map(f => f.replace(/\.js$/, ''))); // ej: es.string.replace-all
}

function loadPresetEnvPluginKeys() {
  try {
    // Rutas internas (pueden cambiar en versiones futuras)
    const pluginData = require('@babel/preset-env/data/shipped-proposals');
    const pluginFeatures = require('@babel/preset-env/data/plugin-features');
    const available = new Set([
      ...Object.keys(pluginData || {}),
      ...Object.keys(pluginFeatures || {})
    ]);
    return available;
  } catch (e) {
    console.warn('[generate-whitelist] No se pudieron cargar datos internos de preset-env:', e.message);
    return new Set();
  }
}

function intersect(a, b) {
  const out = [];
  for (const v of a) if (b.has(v)) out.push(v);
  return out.sort();
}

function main() {
  const coreJs = loadCoreJsModules();
  const presetEnv = loadPresetEnvPluginKeys();
  const intersection = intersect(coreJs, presetEnv);
  const outPath = path.join(process.cwd(), 'generated-whitelist.json');
  fs.writeFileSync(outPath, JSON.stringify({ generatedAt: new Date().toISOString(), count: intersection.length, features: intersection }, null, 2));
  console.log(`[generate-whitelist] Guardado ${intersection.length} features en ${outPath}`);
}

main();
