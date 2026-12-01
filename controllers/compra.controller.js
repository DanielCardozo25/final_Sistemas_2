// Controlador de compras.
// Valida el carrito, descuenta stock de forma atómica, actualiza el saldo y registra el ticket.

import fs from 'fs';
import path from 'path';
import Producto from '../models/Producto.js';
import Cliente from '../models/Cliente.js';
import Ticket from '../models/Ticket.js';
import Contador from '../models/Contador.js';
import { MENSAJES } from '../utils/messages.js';
import { responderError, responderOk } from '../utils/response.js';

// Obtiene el próximo número de ticket con un incremento atómico.
async function obtenerSiguienteNroTicket() {
  const contador = await Contador.findOneAndUpdate(
    { _id: 'ticket' },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return contador.seq;
}

// Devuelve un mensaje de error si el carrito es inválido; null si es correcto.
function validarCarrito(carrito) {
  if (!Array.isArray(carrito) || carrito.length === 0) {
    return MENSAJES.CARRITO_REQUERIDO;
  }
  for (const item of carrito) {
    if (!item || !Number.isInteger(item.cantidad) || item.cantidad <= 0) {
      return MENSAJES.CANTIDAD_INVALIDA;
    }
  }
  return null;
}

// Recorre el carrito, valida productos y stock, y arma los items con precios.
// Devuelve { itemsValidados, total } o { error, status }.
async function validarItems(carrito) {
  const itemsValidados = [];
  let total = 0;

  for (const item of carrito) {
    const producto = await Producto.findById(item.productoId);
    if (!producto) {
      return { error: MENSAJES.PRODUCTO_NO_ENCONTRADO(item.productoId), status: 404 };
    }
    if (producto.stock < item.cantidad) {
      return { error: MENSAJES.STOCK_INSUFICIENTE(producto.nombre, producto.stock), status: 400 };
    }

    const subtotalLinea = producto.precio * item.cantidad;
    total += subtotalLinea;
    itemsValidados.push({
      productoId: producto._id,
      nombre: producto.nombre,
      cantidad: item.cantidad,
      precioUnitario: producto.precio,
      subtotalLinea
    });
  }

  return { itemsValidados, total };
}

// Devuelve el stock de los items ya descontados (rollback ante un fallo).
async function revertirStock(items) {
  for (const item of items) {
    await Producto.updateOne({ _id: item.productoId }, { $inc: { stock: item.cantidad } });
  }
}

// Descuenta stock con condición stock >= cantidad para evitar sobreventa.
// Devuelve null si todo salió bien o { error, status } ante un conflicto.
async function descontarStock(itemsValidados) {
  const descontados = [];

  for (const item of itemsValidados) {
    const resultado = await Producto.updateOne(
      { _id: item.productoId, stock: { $gte: item.cantidad } },
      { $inc: { stock: -item.cantidad } }
    );

    if (resultado.modifiedCount !== 1) {
      await revertirStock(descontados);
      return { error: MENSAJES.STOCK_INSUFICIENTE_SIN_DETALLE(item.nombre), status: 409 };
    }
    descontados.push(item);
  }

  return null;
}

// Crea y guarda el ticket en la base.
async function registrarTicket({ nroTicket, cliente, medioPago, itemsValidados, total }) {
  const fecha = new Date();
  const totalArticulos = itemsValidados.reduce((suma, item) => suma + item.cantidad, 0);

  const ticket = new Ticket({
    nroTicket,
    clienteId: cliente._id,
    clienteNombre: `${cliente.nombre} ${cliente.apellido}`,
    fecha: fecha.toLocaleDateString(),
    hora: fecha.toLocaleTimeString(),
    formaPago: medioPago || cliente.formaPago,
    items: itemsValidados,
    totalArticulos,
    total
  });

  await ticket.save();
  return ticket;
}

// Escribe un respaldo local en texto plano dentro de tickets_compra/.
function escribirRespaldo(cliente, ticket) {
  const directorio = path.join(process.cwd(), 'tickets_compra');
  if (!fs.existsSync(directorio)) {
    fs.mkdirSync(directorio, { recursive: true });
  }

  const sello = new Date().toISOString().replace(/[:.]/g, '-');
  const archivo = path.join(directorio, `${cliente._id}_${sello}.txt`);
  const lineas = ticket.items.map((item) => `- ${item.nombre} x${item.cantidad} = ${item.subtotalLinea}`);
  const contenido = [
    `Ticket: ${ticket.nroTicket}`,
    `Cliente: ${cliente.nombre}`,
    `Fecha: ${ticket.fecha} ${ticket.hora}`,
    `Total: ${ticket.total}`,
    'Items:',
    ...lineas
  ].join('\n');

  fs.writeFileSync(archivo, contenido);
}

export async function realizarCompra(req, res) {
  // El cliente se toma del token, nunca del body.
  const clienteId = req.clienteId;
  const { carrito, medioPago } = req.body;

  const errorCarrito = validarCarrito(carrito);
  if (errorCarrito) {
    return responderError(res, 400, errorCarrito);
  }

  try {
    const cliente = await Cliente.findById(clienteId);
    if (!cliente) {
      return responderError(res, 404, MENSAJES.CLIENTE_NO_ENCONTRADO);
    }

    const validacion = await validarItems(carrito);
    if (validacion.error) {
      return responderError(res, validacion.status, validacion.error);
    }

    const { itemsValidados, total } = validacion;
    if (cliente.saldo < total) {
      return responderError(res, 400, MENSAJES.SALDO_INSUFICIENTE(cliente.saldo, total));
    }

    const errorStock = await descontarStock(itemsValidados);
    if (errorStock) {
      return responderError(res, errorStock.status, errorStock.error);
    }

    const nroTicket = await obtenerSiguienteNroTicket();
    const ticket = await registrarTicket({ nroTicket, cliente, medioPago, itemsValidados, total });

    await Cliente.findByIdAndUpdate(clienteId, { $inc: { saldo: -total } });
    escribirRespaldo(cliente, ticket);

    return responderOk(res, { mensaje: MENSAJES.COMPRA_EXITOSA, ticket });
  } catch (error) {
    return responderError(res, 500, MENSAJES.ERROR_COMPRA, { error: error.message });
  }
}