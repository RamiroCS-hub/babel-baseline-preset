const babel = require('@babel/core');
const baselinePreset = require('../lib/index');



// 1. Optional chaining (?.) y nullish coalescing (??) - Babel puede transpilar ambas sin polyfill
const codeSyntax = `
const obj = {};
const value = obj?.prop ?? 'default';
console.log(value);
`;

// 2. Métodos que requieren polyfill o runtime helpers: Array.flat, String.replaceAll, Object.fromEntries, Promise.any, includes
const codePolyfills = `
const arr = [1, [2, 3]];
console.log(arr.flat());
const str = 'foo-bar';
console.log(str.replaceAll('-', '/'));
const entries = [['a',1], ['b',2]];
console.log(Object.fromEntries(entries));
Promise.any([
  Promise.reject('x'),
  Promise.resolve(42)
]).then(v => console.log('any->', v));
console.log([1,2,3].includes(2));
console.log(str.includes('foo'));
`;

function transpileAndShow(code, year, label) {
  const { code: transpiled } = babel.transformSync(code, {
    presets: [[baselinePreset, { year }]],
    filename: 'test.js',
  });
  console.log(`\n--- ${label} (baseline year: ${year}) ---`);
  console.log('Código original:\n', code);
  console.log('Código transpileado:\n', transpiled);
}



// Prueba: Optional chaining y nullish coalescing
transpileAndShow(codeSyntax, 2018, 'Optional chaining y nullish coalescing (2018)');
transpileAndShow(codeSyntax, 2020, 'Optional chaining y nullish coalescing (2020)');

// Prueba: Métodos que requieren polyfill
transpileAndShow(codePolyfills, 2020, 'Polyfills varios (baseline 2020)');
transpileAndShow(codePolyfills, 2024, 'Polyfills varios (baseline 2024)');