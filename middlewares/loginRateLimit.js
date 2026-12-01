// Límite simple de intentos de login: 5 por minuto por IP, en memoria.

import { MENSAJES } from '../utils/messages.js';
import { responderError } from '../utils/response.js';

const MAXIMO_INTENTOS = 5;
const VENTANA_MS = 60 * 1000;
const intentosPorIp = new Map();

export function loginRateLimit(req, res, next) {
  const ip = obtenerIp(req);
  const ahora = Date.now();

  let registro = intentosPorIp.get(ip);
  if (!registro || ahora > registro.reset) {
    registro = { intentos: 0, reset: ahora + VENTANA_MS };
    intentosPorIp.set(ip, registro);
  }

  registro.intentos += 1;
  if (registro.intentos > MAXIMO_INTENTOS) {
    return responderError(res, 429, MENSAJES.DEMASIADOS_INTENTOS);
  }

  next();
}

// Limpia los intentos de una IP tras un login exitoso.
export function resetLoginAttempts(req) {
  intentosPorIp.delete(obtenerIp(req));
}

function obtenerIp(req) {
  return req.ip || req.socket?.remoteAddress || 'desconocida';
}