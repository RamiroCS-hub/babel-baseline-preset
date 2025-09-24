// Mapeo heurístico de nombres baseline a claves de preset-env/core-js
function mapBaselineToPresetEnv(featureName) {
  if (/^String (\w+)\(\)/.test(featureName)) {
    const method = featureName.match(/^String (\w+)\(\)/)[1];
    return `es.string.${method.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
  }
  if (/^Array (\w+)\(\)/.test(featureName)) {
    const method = featureName.match(/^Array (\w+)\(\)/)[1];
    return `es.array.${method.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
  }
  if (/^Promise (\w+)\(\)/.test(featureName)) {
    const method = featureName.match(/^Promise (\w+)\(\)/)[1];
    return `es.promise.${method.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
  }
  if (/^Object (\w+)\(\)/.test(featureName)) {
    const method = featureName.match(/^Object (\w+)\(\)/)[1];
    return `es.object.${method.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
  }
  if (/^Number (\w+)\(\)/.test(featureName)) {
    const method = featureName.match(/^Number (\w+)\(\)/)[1];
    return `es.number.${method.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
  }
  return null;
}

module.exports = { mapBaselineToPresetEnv };
