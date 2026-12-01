// Controlador de clientes.
// El listado y el CRUD son de administración; el detalle y el cambio de clave son del propio cliente.

import Cliente from '../models/Cliente.js';
import { MENSAJES } from '../utils/messages.js';
import { responderError, responderOk } from '../utils/response.js';
import { verifyPassword, isHashed, hashPassword } from '../utils/security.js';

// Hashea la clave si viene en texto plano (al crear o actualizar un cliente).
function prepararDatos(datos) {
  const copia = { ...datos };
  if (copia.clave && !isHashed(copia.clave)) {
    copia.clave = hashPassword(copia.clave);
  }
  return copia;
}

export async function listarClientes(req, res) {
  try {
    const clientes = await Cliente.find().select('nombre apellido');
    return responderOk(res, clientes);
  } catch (error) {
    return responderError(res, 500, MENSAJES.ERROR_CLIENTES, { error: error.message });
  }
}

export async function obtenerCliente(req, res) {
  if (req.params.id !== req.clienteId) {
    return responderError(res, 403, MENSAJES.NO_VER_OTRO_CLIENTE);
  }

  try {
    const cliente = await Cliente.findById(req.clienteId).select('-clave');
    if (!cliente) {
      return responderError(res, 404, MENSAJES.CLIENTE_NO_ENCONTRADO);
    }
    return responderOk(res, cliente);
  } catch (error) {
    return responderError(res, 500, MENSAJES.ERROR_CLIENTES, { error: error.message });
  }
}

export async function crearCliente(req, res) {
  try {
    const cliente = await Cliente.create(prepararDatos(req.body));
    const clienteSinClave = cliente.toObject();
    delete clienteSinClave.clave;
    return responderOk(res, clienteSinClave, 201);
  } catch (error) {
    return responderError(res, 500, MENSAJES.ERROR_CREAR_CLIENTE, { error: error.message });
  }
}

export async function actualizarCliente(req, res) {
  try {
    const cliente = await Cliente.findByIdAndUpdate(req.params.id, prepararDatos(req.body), { new: true }).select('-clave');
    if (!cliente) {
      return responderError(res, 404, MENSAJES.CLIENTE_NO_ENCONTRADO);
    }
    return responderOk(res, cliente);
  } catch (error) {
    return responderError(res, 500, MENSAJES.ERROR_ACTUALIZAR_CLIENTE, { error: error.message });
  }
}

export async function eliminarCliente(req, res) {
  try {
    const cliente = await Cliente.findByIdAndDelete(req.params.id);
    if (!cliente) {
      return responderError(res, 404, MENSAJES.CLIENTE_NO_ENCONTRADO);
    }
    return responderOk(res, { mensaje: MENSAJES.CLIENTE_ELIMINADO });
  } catch (error) {
    return responderError(res, 500, MENSAJES.ERROR_ELIMINAR_CLIENTE, { error: error.message });
  }
}

export async function cambiarClave(req, res) {
  const { claveActual, claveNueva } = req.body;

  try {
    const cliente = await Cliente.findById(req.clienteId);
    if (!cliente) {
      return responderError(res, 404, MENSAJES.CLIENTE_NO_ENCONTRADO);
    }
    if (!verifyPassword(claveActual, cliente.clave)) {
      return responderError(res, 401, MENSAJES.CLAVE_ACTUAL_INCORRECTA);
    }

    cliente.clave = hashPassword(claveNueva);
    await cliente.save();
    return responderOk(res, { mensaje: MENSAJES.CLAVE_ACTUALIZADA });
  } catch (error) {
    return responderError(res, 500, MENSAJES.ERROR_CAMBIAR_CLAVE, { error: error.message });
  }
}