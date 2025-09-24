const babel = require('@babel/core');
const baselinePreset = require('../lib/index');

function testTranspilation({ code, year, shouldTranspile, featureName }) {
  const { code: transpiled } = babel.transformSync(code, {
    presets: [[baselinePreset, { year }]],
    filename: 'test.js',
  });
  const transpiledHasFeature = transpiled.includes(featureName);
  if (shouldTranspile && transpiledHasFeature) {
    throw new Error(`La feature ${featureName} NO debería estar en el código transpileado para el año ${year}`);
  }
  if (!shouldTranspile && !transpiledHasFeature) {
    throw new Error(`La feature ${featureName} debería estar en el código transpileado para el año ${year}`);
  }
  console.log(`Test para ${featureName} con year=${year} OK`);
}

// Ejemplo de test: replaceAll no está en baseline 2020, sí en 2024
const code = `const str = 'foo-bar'; str.replaceAll('-', '/')`;

try {
  testTranspilation({
    code,
    year: 2020,
    shouldTranspile: true,
    featureName: 'replaceAll',
  });
  testTranspilation({
    code,
    year: 2024,
    shouldTranspile: false,
    featureName: 'replaceAll',
  });
  console.log('Todos los tests pasaron');
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
