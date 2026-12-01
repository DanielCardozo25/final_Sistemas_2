// Middlewares de autenticación y autorización.
// requireAuth valida el token Bearer; requireAdmin valida la clave de administración.

import { verifyToken, safeEqual } from '../utils/security.js';
import { MENSAJES } from '../utils/messages.js';
import { responderError } from '../utils/response.js';

export function requireAuth(req, res, next) {
  const header = req.headers['authorization'] || '';
  const coincidencia = header.match(/^Bearer\s+(.+)$/i);
  const payload = coincidencia ? verifyToken(coincidencia[1]) : null;

  if (!payload) {
    return responderError(res, 401, MENSAJES.NO_AUTORIZADO);
  }

  req.clienteId = payload.sub;
  next();
}

export function requireAdmin(req, res, next) {
  const claveEsperada = process.env.ADMIN_API_KEY;
  if (!claveEsperada) {
    return responderError(res, 403, MENSAJES.ADMIN_NO_CONFIGURADO);
  }

  const claveRecibida = req.headers['x-admin-key'];
  if (!claveRecibida || !safeEqual(claveRecibida, claveEsperada)) {
    return responderError(res, 403, MENSAJES.ADMIN_KEY_INVALIDA);
  }

  next();
}