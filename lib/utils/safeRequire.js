function safeRequire(name, debug) {
  try {
    return require(name);
  } catch (e) {
    if (e && e.code === 'MODULE_NOT_FOUND') {
      console.warn(`[babel-baseline-preset] Módulo opcional no encontrado: ${name}`);
    } else {
      console.warn(`[babel-baseline-preset] Error cargando ${name}: ${e.message}`);
    }
    if (debug) console.warn(e);
    return null;
  }
}

module.exports = { safeRequire };
