// Entrypoint del preset (capa orquestación)
const presetEnv = require('@babel/preset-env');
const { features } = require('web-features');
const { loadGeneratedWhitelist } = require('./utils/whitelist');
const { mapBaselineToPresetEnv, getBaselineFeatures, buildBaselinePolyfillModules } = require('./utils/baseline');

/**
 * Preset de Babel que transpila solo las features que no están en baseline según el año configurado.
 * @param {object} api - Babel API
 * @param {object} options - Opciones del preset
 * @param {number} [options.year] - Año para baseline (por defecto, año actual)
 */
module.exports = function baselinePreset(api, options = {}) {
  api.assertVersion(7);
  const year = options.year || new Date().getFullYear();

  // Obtener features baseline
  const baselineFeatures = getBaselineFeatures(year);

  // Crear un Set con los nombres de las features baseline
  const baselineSet = new Set(baselineFeatures.map(f => f.name));
  console.log(`[babel-baseline-preset] Baseline para el año ${year}: ${baselineSet.size} features`);

  // mapping heurístico movido a utils/mapping.js


  // Carga dinámica de whitelist generada externamente o cálculo en runtime
  // loadGeneratedWhitelist ahora en utils/whitelist.js

  const BABEL_SUPPORTED = loadGeneratedWhitelist();

  // Estrategia ajustada: no forzar include masivo.
  // Dejamos que preset-env haga detección normal y solo usamos include selectivo
  // si el usuario lo solicita vía options.forceInclude (array) o si future: análisis AST.
  const userForce = Array.isArray(options.forceInclude) ? options.forceInclude : [];

  // Determinar features fuera de baseline → mapear → filtrar por whitelist dinámica
  const outOfBaselineMapped = Object.values(features)
    .filter(f => !baselineSet.has(f.name))
    .map(f => ({ original: f.name, mapped: mapBaselineToPresetEnv(f.name) }))
    .filter(o => o.mapped && BABEL_SUPPORTED.has(o.mapped));

  // Determinar si necesitamos polyfills de propuestas (esnext.*) según baseline
  // Si 'String replaceAll()' NO está en baseline, activamos proposals; cuando entra en baseline se desactiva
  const needsReplaceAllProposal = !baselineSet.has('String replaceAll()');
  const needsPromiseAnyProposal = !baselineSet.has('Promise any()') && !baselineSet.has('Promise.any()');
  const needsProposals = needsReplaceAllProposal || needsPromiseAnyProposal;

  const autoIncludes = [...new Set(outOfBaselineMapped.map(o => o.mapped))];

  if (autoIncludes.length) {
    console.log(`[babel-baseline-preset] Features fuera de baseline a incluir: ${autoIncludes.join(', ')}`);
  } else {
    console.log('[babel-baseline-preset] No se detectaron features fuera de baseline mapeables para incluir.');
  }

  // Mezclar con forceInclude (prioridad usuario)
  const forceValid = userForce.filter(f => BABEL_SUPPORTED.has(f));
  if (forceValid.length) {
    console.log(`[babel-baseline-preset] forceInclude adicional: ${forceValid.join(', ')}`);
  }
  const finalIncludeSet = new Set([...autoIncludes, ...forceValid]);
  const finalInclude = finalIncludeSet.size ? [...finalIncludeSet] : undefined;

  const corejsOption = needsProposals ? { version: 3, proposals: true } : { version: 3 };

  const presetEnvOptions = {
    include: finalInclude,
    useBuiltIns: 'usage',
    corejs: corejsOption,
  };

  if (!needsProposals) {
    console.log('[babel-baseline-preset] Proposals desactivadas (replaceAll / Promise.any ya baseline)');
  } else {
    console.log('[babel-baseline-preset] Proposals activadas (alguna feature propuesta fuera de baseline)');
  }
  // Construir set dinámico de módulos core-js que corresponden a features baseline
  const stripBaselinePolyfills = options.stripBaselinePolyfills !== false; // default true
  const baselinePolyfillModules = stripBaselinePolyfills ? buildBaselinePolyfillModules(baselineFeatures) : new Set();
  if (stripBaselinePolyfills && baselinePolyfillModules.size) {
    console.log(`[babel-baseline-preset] Limpieza baseline: ${baselinePolyfillModules.size} módulos candidatos a eliminar`);
  }

  const cleanupBaseline = function() {
    return {
      name: 'baseline-strip-polyfills',
      visitor: {
        ImportDeclaration(path) {
          if (!stripBaselinePolyfills || baselinePolyfillModules.size === 0) return;
          const src = path.node.source.value;
            if (baselinePolyfillModules.has(src)) {
              path.remove();
            }
        },
        CallExpression(path) {
          if (!stripBaselinePolyfills || baselinePolyfillModules.size === 0) return;
          const callee = path.get('callee');
          if (callee.isIdentifier({ name: 'require' }) && path.node.arguments.length === 1) {
            const arg = path.node.arguments[0];
            if (arg && arg.type === 'StringLiteral' && baselinePolyfillModules.has(arg.value)) {
              if (path.parentPath.isExpressionStatement()) {
                path.parentPath.remove();
              } else {
                path.replaceWithSourceString('void 0');
              }
            }
          }
        }
      }
    };
  };

  const plugins = [cleanupBaseline];
  return {
    presets: [[presetEnv, presetEnvOptions]],
    plugins,
  };
};
