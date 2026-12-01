// Controlador de PDF.
// Genera el comprobante del ticket usando PDFMonkey (SaaS) y devuelve la URL de descarga.

import Ticket from '../models/Ticket.js';
import { MENSAJES } from '../utils/messages.js';
import { responderError, responderOk } from '../utils/response.js';

const INTENTOS_ESPERA = 20;
const INTERVALO_ESPERA_MS = 1500;

// Crea el documento en PDFMonkey y devuelve su id.
async function crearDocumento(apiKey, templateId, ticket) {
  const payload = {
    document: {
      document_template_id: templateId,
      payload: {
        nroTicket: ticket.nroTicket,
        clienteNombre: ticket.clienteNombre,
        fecha: ticket.fecha,
        hora: ticket.hora,
        formaPago: ticket.formaPago,
        totalArticulos: ticket.totalArticulos,
        total: ticket.total,
        items: ticket.items
      },
      status: 'pending'
    }
  };

  const respuesta = await fetch('https://api.pdfmonkey.io/api/v1/documents', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const datos = await respuesta.json();
  const documentId = datos?.document?.id;

  if (!documentId) {
    throw new Error(JSON.stringify(datos));
  }
  return documentId;
}

// Espera a que el documento esté listo y devuelve la URL de descarga.
async function esperarDescarga(apiKey, documentId) {
  for (let intento = 0; intento < INTENTOS_ESPERA; intento += 1) {
    await new Promise((resolver) => setTimeout(resolver, INTERVALO_ESPERA_MS));

    const respuesta = await fetch(`https://api.pdfmonkey.io/api/v1/documents/${documentId}`, {
      headers: { Authorization: `Bearer ${apiKey}` }
    });
    const datos = await respuesta.json();
    const documento = datos?.document;

    if (documento?.status === 'success') {
      return documento.download_url;
    }
    if (documento?.status === 'failure') {
      throw new Error(JSON.stringify(datos));
    }
  }
  return null;
}

export async function generarPDF(req, res) {
  const apiKey = process.env.PDFMONKEY_API_KEY;
  const templateId = process.env.PDFMONKEY_TEMPLATE_ID;

  if (!apiKey || !templateId) {
    return responderError(res, 500, MENSAJES.PDFMONKEY_NO_CONFIGURADO);
  }

  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return responderError(res, 404, MENSAJES.TICKET_NO_ENCONTRADO);
    }
    if (String(ticket.clienteId) !== String(req.clienteId)) {
      return responderError(res, 403, MENSAJES.NO_DESCARGAR_TICKET_OTRO_CLIENTE);
    }

    const documentId = await crearDocumento(apiKey, templateId, ticket);
    const downloadUrl = await esperarDescarga(apiKey, documentId);

    if (!downloadUrl) {
      return responderError(res, 504, MENSAJES.TIMEOUT_PDF);
    }
    return responderOk(res, { downloadUrl });
  } catch (error) {
    return responderError(res, 500, MENSAJES.ERROR_PDF, { error: error.message });
  }
}