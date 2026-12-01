// Compra: validar que se pueda pagar y confirmar la compra.

import { estado, headersJson } from './estado.js';
import { mostrarCarrito } from './carrito.js';

// Valida que se pueda pagar y muestra el selector de medio de pago.
export function prepararPago() {
  const mensaje = document.getElementById('mensaje-compra');
  mensaje.textContent = '';

  if (estado.carrito.length === 0) {
    mensaje.textContent = 'El carrito está vacío';
    return;
  }
  if (estado.esInvitado || !estado.clienteId) {
    mensaje.textContent = 'Debe loggearse para comprar';
    return;
  }

  document.getElementById('pago').classList.remove('oculto');
}

// Confirma el pago y procesa la compra.
export async function confirmarPago() {
  const boton = document.getElementById('btn-confirmar-pago');
  const mensaje = document.getElementById('mensaje-compra');
  mensaje.textContent = '';

  const medio = document.getElementById('medio-pago').value;
  if (!medio) {
    mensaje.textContent = 'Seleccione medio de pago';
    return;
  }

  boton.disabled = true;
  try {
    const respuesta = await fetch('/api/compra', {
      method: 'POST',
      headers: headersJson(),
      body: JSON.stringify({
        medioPago: medio,
        carrito: estado.carrito.map((item) => ({ productoId: item.productoId, cantidad: item.cantidad }))
      })
    });
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      mensaje.textContent = datos.mensaje;
      boton.disabled = false;
      return;
    }

    document.getElementById('modal-exito').classList.remove('oculto');
    estado.carrito = [];
    mostrarCarrito();
    boton.disabled = false;
  } catch (error) {
    mensaje.textContent = 'Error al procesar la compra';
    console.error(error);
    boton.disabled = false;
  }
}