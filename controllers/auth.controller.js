// Controlador de autenticación.
// Valida credenciales, emite un token firmado y migra claves antiguas en texto plano.

import Cliente from '../models/Cliente.js';
import { MENSAJES } from '../utils/messages.js';
import { responderError, responderOk } from '../utils/response.js';
import { normalize, verifyPassword, isHashed, hashPassword, signToken } from '../utils/security.js';
import { resetLoginAttempts } from '../middlewares/loginRateLimit.js';

// Busca un cliente por mail o por "nombre.apellido", normalizando acentos y mayúsculas.
function buscarClientePorUsuario(clientes, usuario) {
  return clientes.find((cliente) => {
    const coincideMail = normalize(cliente.mail) === normalize(usuario);
    const coincideNombre = normalize(`${cliente.nombre}.${cliente.apellido}`) === normalize(usuario);
    return coincideMail || coincideNombre;
  });
}

// Si la clave guardada está en texto plano, la re-hashea al primer ingreso correcto.
async function migrarClaveSiEsTextoPlano(cliente, password) {
  if (isHashed(cliente.clave)) {
    return;
  }
  cliente.clave = hashPassword(password);
  await cliente.save();
}

export async function login(req, res) {
  const { usuario, password } = req.body;

  if (!usuario || !password) {
    return responderError(res, 400, MENSAJES.USUARIO_PASSWORD_REQUERIDOS);
  }
  if (!process.env.TOKEN_SECRET) {
    return responderError(res, 500, MENSAJES.TOKEN_SECRET_FALTANTE);
  }

  try {
    const clientes = await Cliente.find();
    const cliente = buscarClientePorUsuario(clientes, usuario);

    if (!cliente || !verifyPassword(password, cliente.clave)) {
      return responderError(res, 401, MENSAJES.CREDENCIALES_INVALIDAS);
    }

    await migrarClaveSiEsTextoPlano(cliente, password);

    // Login exitoso: se limpia el contador de intentos de esta IP.
    resetLoginAttempts(req);

    const token = signToken(cliente._id);
    return responderOk(res, { token, clienteId: cliente._id, nombre: cliente.nombre });
  } catch (error) {
    console.error('Error en login:', error);
    return responderError(res, 500, MENSAJES.ERROR_LOGIN, { error: error.message });
  }
}