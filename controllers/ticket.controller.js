// Controlador de tickets.
// Un cliente solo puede listar y consultar sus propios tickets (el id viene del token).

import Ticket from '../models/Ticket.js';
import { MENSAJES } from '../utils/messages.js';
import { responderError, responderOk } from '../utils/response.js';

export async function ticketsPorCliente(req, res) {
  // El id de la URL debe coincidir con el del token; si no, es otro cliente.
  if (req.params.clienteId !== req.clienteId) {
    return responderError(res, 403, MENSAJES.NO_VER_TICKETS_OTRO_CLIENTE);
  }

  try {
    const tickets = await Ticket.find({ clienteId: req.clienteId }).sort({ _id: -1 });
    return responderOk(res, tickets);
  } catch (error) {
    return responderError(res, 500, MENSAJES.ERROR_TICKETS, { error: error.message });
  }
}

export async function obtenerTicket(req, res) {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return responderError(res, 404, MENSAJES.TICKET_NO_ENCONTRADO);
    }
    if (String(ticket.clienteId) !== String(req.clienteId)) {
      return responderError(res, 403, MENSAJES.NO_VER_TICKET_OTRO_CLIENTE);
    }
    return responderOk(res, ticket);
  } catch (error) {
    return responderError(res, 500, MENSAJES.ERROR_TICKETS, { error: error.message });
  }
}