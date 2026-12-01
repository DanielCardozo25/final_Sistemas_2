// Perfil del cliente: datos, lista de tickets, detalle, PDF y cambio de clave.

import { estado, authHeaders, headersJson } from './estado.js';

// Muestra el perfil y oculta la tienda.
export async function mostrarPerfil() {
  document.getElementById('tienda').classList.add('oculto');
  document.getElementById('carrito').classList.add('oculto');
  document.getElementById('perfil').classList.remove('oculto');

  const btn = document.querySelector('#bienvenida button');
  if (btn) {
    btn.textContent = 'Volver a compras';
    btn.onclick = () => {
      document.getElementById('perfil').classList.add('oculto');
      document.getElementById('tienda').classList.remove('oculto');
      document.getElementById('carrito').classList.remove('oculto');
      btn.textContent = 'Perfil';
      btn.onclick = mostrarPerfil;
    };
  }

  await mostrarDatosPerfil();
  await mostrarListaTickets();
}

// Carga y muestra los datos del cliente autenticado.
async function mostrarDatosPerfil() {
  const datos = document.getElementById('perfil-datos');
  datos.innerHTML = '';
  try {
    const respuesta = await fetch('/api/clientes/' + estado.clienteId, { headers: authHeaders() });
    const cliente = await respuesta.json();
    datos.innerHTML =
      '<p>Nombre: ' + cliente.nombre + ' ' + cliente.apellido + '</p>' +
      '<p>Mail: ' + cliente.mail + '</p>' +
      '<p>Forma de pago: ' + cliente.formaPago + '</p>';
  } catch (error) {
    console.error(error);
  }
}

// Carga y muestra la lista de tickets del cliente.
async function mostrarListaTickets() {
  const contenedor = document.getElementById('tickets-lista');
  contenedor.innerHTML = '';
  try {
    const respuesta = await fetch('/api/tickets/cliente/' + estado.clienteId, { headers: authHeaders() });
    const tickets = await respuesta.json();
    tickets.forEach((ticket) => {
      const div = document.createElement('div');
      div.textContent = ticket.fecha + ' ' + ticket.hora + ' - Total: $' + ticket.total;
      div.style.cursor = 'pointer';
      div.addEventListener('click', () => mostrarTicket(ticket._id));
      contenedor.appendChild(div);
      contenedor.appendChild(document.createElement('br'));
    });
  } catch (error) {
    console.error(error);
  }
}

// Muestra el detalle de un ticket.
async function mostrarTicket(id) {
  try {
    const respuesta = await fetch('/api/tickets/' + id, { headers: authHeaders() });
    const ticket = await respuesta.json();
    const detalle = document.getElementById('ticket-detalle');
    const items = ticket.items
      .map((item) => '<p>' + item.nombre + ' x' + item.cantidad + ' - $' + item.precioUnitario + '</p>')
      .join('');

    detalle.innerHTML =
      '<p>Nro: ' + ticket.nroTicket + '</p>' +
      '<p>Cliente: ' + ticket.clienteNombre + '</p>' +
      '<p>Fecha: ' + ticket.fecha + ' ' + ticket.hora + '</p>' +
      '<p>Forma pago: ' + ticket.formaPago + '</p>' +
      '<p>Total: $' + ticket.total + '</p>' +
      '<p>Items:</p>' + items + '<br>';

    const boton = document.createElement('button');
    boton.id = 'btn-imprimir';
    boton.className = 'btn-comprar';
    boton.textContent = 'Descargar ticket';
    boton.addEventListener('click', () => imprimirTicket(ticket._id));
    detalle.appendChild(boton);
  } catch (error) {
    console.error(error);
  }
}

// Descarga el PDF del ticket abriendo la URL devuelta por el backend.
function imprimirTicket(id) {
  fetch('/api/pdf/' + id, { headers: authHeaders() })
    .then((respuesta) => respuesta.json())
    .then((datos) => {
      if (datos.downloadUrl) {
        window.open(datos.downloadUrl, '_blank');
        return;
      }
      const detalle = datos.detail ? ': ' + JSON.stringify(datos.detail) : '';
      const error = datos.error ? ': ' + datos.error : '';
      alert((datos.mensaje || 'Error al generar PDF') + detalle + error);
    })
    .catch((error) => {
      console.error(error);
      alert('Error al generar PDF');
    });
}

// Muestra el modal de cambio de clave con el texto indicado.
function mostrarModalClave(texto) {
  document.getElementById('modal-clave-msg').textContent = texto;
  document.getElementById('modal-clave').classList.remove('oculto');
}

// Cierra el modal de cambio de clave y refresca el perfil.
function cerrarCambioClave() {
  document.getElementById('modal-clave').classList.add('oculto');
  document.getElementById('cambio-clave').classList.add('oculto');
  document.getElementById('btn-cambiar-clave').classList.remove('oculto');
  mostrarPerfil();
}

// Cambia la contraseña del cliente autenticado.
export async function confirmarCambioClave() {
  const mensaje = document.getElementById('mensaje-clave');
  mensaje.textContent = '';

  const actual = document.getElementById('clave-actual').value;
  const nueva = document.getElementById('clave-nueva').value;

  try {
    const respuesta = await fetch('/api/clientes/' + estado.clienteId + '/clave', {
      method: 'PUT',
      headers: headersJson(),
      body: JSON.stringify({ claveActual: actual, claveNueva: nueva })
    });

    if (!respuesta.ok) {
      mostrarModalClave('datos erroneos');
      return;
    }

    mostrarModalClave('clave cambiada con exito');
    document.getElementById('modal-clave-ok').onclick = cerrarCambioClave;
  } catch (error) {
    mensaje.textContent = 'Error';
    console.error(error);
  }
}