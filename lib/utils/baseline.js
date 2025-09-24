// Helpers relacionados con baseline
const { features } = require('web-features');
const { mapBaselineToPresetEnv } = require('./mapping');

function getBaselineFeatures(year) {
  return Object.values(features).filter(f => {
    if (!f.status || !f.status.baseline) return false;
    const dateStr = f.status.baseline_high_date;
    if (!dateStr) return false;
    const featureYear = parseInt(dateStr.split('-')[0], 10);
    return featureYear <= year;
  });
}

function buildBaselinePolyfillModules(baselineFeatures) {
  const modules = new Set();
  baselineFeatures.forEach(f => {
    const name = f.name;
    const m = name.match(/^(String|Array|Promise|Object|Number) (\w+)\(\)/);
    if (m) {
      const type = m[1].toLowerCase();
      const method = m[2].replace(/([A-Z])/g,'-$1').toLowerCase();
      const add = mod => modules.add(`core-js/modules/${mod}.js`);
      if (type === 'string') {
        add(`es.string.${method}`);
        add(`esnext.string.${method}`);
      } else if (type === 'array') {
        add(`es.array.${method}`);
      } else if (type === 'promise') {
        add(`es.promise.${method}`);
        add(`esnext.promise.${method}`);
      } else if (type === 'object') {
        add(`es.object.${method}`);
      } else if (type === 'number') {
        add(`es.number.${method}`);
      }
    }
  });
  return modules;
}

module.exports = { getBaselineFeatures, buildBaselinePolyfillModules, mapBaselineToPresetEnv };
