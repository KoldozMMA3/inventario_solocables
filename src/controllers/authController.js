const config = require('../config/env');
const authService = require('../services/authService');

function login(req, res, next) {
  try {
    const { username, password } = req.body || {};
    const result = authService.login(username, password);
    const maxAgeMs = config.sessionTtlHours * 60 * 60 * 1000;
    res.cookie('scf_session', result.token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: maxAgeMs
    });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

function logout(req, res, next) {
  try {
    authService.logout(req.sessionToken);
    res.clearCookie('scf_session');
    return res.json({ mensaje: 'Sesion cerrada correctamente.' });
  } catch (err) {
    return next(err);
  }
}

function me(req, res) {
  return res.json({ usuario: req.user });
}

function listUsers(req, res, next) {
  try {
    return res.json({ usuarios: authService.listUsers() });
  } catch (err) {
    return next(err);
  }
}

function createUser(req, res, next) {
  try {
    const created = authService.createUser(req.body || {});
    return res.status(201).json({ usuario: created });
  } catch (err) {
    return next(err);
  }
}

function updateUser(req, res, next) {
  try {
    const updated = authService.updateUser(req.params.id, req.body || {}, req.user.id);
    return res.json({ usuario: updated });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  login,
  logout,
  me,
  listUsers,
  createUser,
  updateUser
};