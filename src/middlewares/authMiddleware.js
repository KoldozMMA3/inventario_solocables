const authService = require('../services/authService');

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(';').forEach((pair) => {
    const idx = pair.indexOf('=');
    if (idx > -1) {
      const key = pair.slice(0, idx).trim();
      const val = pair.slice(idx + 1).trim();
      cookies[key] = decodeURIComponent(val);
    }
  });
  return cookies;
}

function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies.scf_session || null;
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  const user = authService.getSessionUser(token);
  if (!user) {
    return res.status(401).json({
      error: 'Sesion no valida o expirada. Inicie sesion nuevamente.'
    });
  }
  req.user = user;
  req.sessionToken = token;
  return next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.rol !== 'ADMIN') {
    return res.status(403).json({
      error: 'Acceso restringido: esta accion requiere perfil de Administrador.'
    });
  }
  return next();
}

module.exports = {
  extractToken,
  requireAuth,
  requireAdmin
};