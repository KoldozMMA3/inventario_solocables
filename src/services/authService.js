const config = require('../config/env');
const userModel = require('../models/userModel');
const AppError = require('../utils/appError');
const { hashPassword, verifyPassword, generateSessionToken } = require('../utils/security');

function login(username, password) {
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanPass = String(password || '');

  if (!cleanUser || !cleanPass) {
    throw new AppError('Debe ingresar usuario y contrasena.', 400);
  }

  const user = userModel.findByUsername(cleanUser);
  if (!user || !verifyPassword(cleanPass, user.password_hash)) {
    throw new AppError('Credenciales incorrectas. Verifique su usuario y contrasena.', 401);
  }

  if (!user.activo) {
    throw new AppError('La cuenta se encuentra desactivada. Contacte al administrador.', 403);
  }

  userModel.purgeExpiredSessions();
  const token = generateSessionToken();
  userModel.createSession(token, user.id, config.sessionTtlHours);
  userModel.updateLastLogin(user.id);

  return {
    token,
    usuario: {
      id: user.id,
      username: user.username,
      nombre_completo: user.nombre_completo,
      rol: user.rol
    }
  };
}

function logout(token) {
  if (token) {
    userModel.deleteSession(token);
  }
}

function getSessionUser(token) {
  if (!token) return null;
  const session = userModel.findSessionWithUser(token);
  if (!session || !session.activo) return null;
  return {
    id: session.id,
    username: session.username,
    nombre_completo: session.nombre_completo,
    rol: session.rol
  };
}

function listUsers() {
  return userModel.findAll();
}

function createUser({ username, password, nombre_completo, rol }) {
  const cleanUsername = String(username || '').trim().toLowerCase();
  const cleanName = String(nombre_completo || '').trim();
  const cleanRole = String(rol || 'OPERADOR').toUpperCase().trim();
  const cleanPass = String(password || '');

  if (!cleanUsername || cleanUsername.length < 3 || !/^[a-z0-9._-]+$/.test(cleanUsername)) {
    throw new AppError('El usuario debe tener al menos 3 caracteres alfanumericos sin espacios.', 400);
  }
  if (!cleanName || cleanName.length < 3) {
    throw new AppError('Debe indicar el nombre completo del usuario.', 400);
  }
  if (!cleanPass || cleanPass.length < 6) {
    throw new AppError('La contrasena debe tener al menos 6 caracteres.', 400);
  }
  if (!['ADMIN', 'OPERADOR'].includes(cleanRole)) {
    throw new AppError('El rol debe ser ADMIN u OPERADOR.', 400);
  }
  if (userModel.findByUsername(cleanUsername)) {
    throw new AppError(`El nombre de usuario "${cleanUsername}" ya se encuentra registrado.`, 409);
  }

  return userModel.create({
    username: cleanUsername,
    passwordHash: hashPassword(cleanPass),
    nombreCompleto: cleanName,
    rol: cleanRole
  });
}

function updateUser(id, payload, currentUserId) {
  const target = userModel.findById(Number(id));
  if (!target) {
    throw new AppError('Usuario no encontrado.', 404);
  }

  if (Number(id) === Number(currentUserId) && payload.activo === false) {
    throw new AppError('No puede desactivar su propia cuenta de administrador.', 400);
  }

  const updates = {};
  if (payload.nombre_completo !== undefined) {
    const cleanName = String(payload.nombre_completo).trim();
    if (cleanName.length < 3) {
      throw new AppError('El nombre completo debe tener al menos 3 caracteres.', 400);
    }
    updates.nombreCompleto = cleanName;
  }

  if (payload.rol !== undefined) {
    const cleanRole = String(payload.rol).toUpperCase().trim();
    if (!['ADMIN', 'OPERADOR'].includes(cleanRole)) {
      throw new AppError('El rol debe ser ADMIN u OPERADOR.', 400);
    }
    if (Number(id) === Number(currentUserId) && cleanRole !== 'ADMIN') {
      throw new AppError('No puede retirar el rol de administrador a su propia cuenta.', 400);
    }
    updates.rol = cleanRole;
  }

  if (payload.activo !== undefined) {
    updates.activo = Boolean(payload.activo);
  }

  if (payload.password !== undefined && String(payload.password).length > 0) {
    if (String(payload.password).length < 6) {
      throw new AppError('La nueva contrasena debe tener al menos 6 caracteres.', 400);
    }
    updates.passwordHash = hashPassword(String(payload.password));
  }

  return userModel.update(Number(id), updates);
}

module.exports = {
  login,
  logout,
  getSessionUser,
  listUsers,
  createUser,
  updateUser
};