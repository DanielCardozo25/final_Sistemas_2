// Sesión del cliente: login, bienvenida, medios de pago y cierre de sesión.

import { estado, authHeaders } from './estado.js';
import { mostrarCarrito } from './carrito.js';
import { mostrarPerfil } from './perfil.js';

// Muestra el saludo y el botón de perfil tras iniciar sesión.
export function mostrarBienvenida(nombre) {
  const bienvenida = document.getElementById('bienvenida');
  bienvenida.textContent = 'Sesión de ' + nombre;
  bienvenida.classList.remove('oculto');

  const btnPerfil = document.createElement('button');
  btnPerfil.textContent = 'Perfil';
  btnPerfil.className = 'btn-comprar';
  btnPerfil.addEventListener('click', mostrarPerfil);
  bienvenida.appendChild(btnPerfil);

  document.getElementById('btn-logout').classList.remove('oculto');
}

// Cierra la sesión: limpia el estado y vuelve a la vista de invitado.
export function cerrarSesion() {
  estado.token = null;
  estado.clienteId = null;
  estado.esInvitado = true;
  estado.carrito = [];
  mostrarCarrito();

  document.getElementById('btn-logout').classList.add('oculto');
  document.getElementById('bienvenida').classList.add('oculto');
  document.getElementById('bienvenida').innerHTML = '';
  document.getElementById('btn-login').classList.remove('oculto');

  document.getElementById('perfil').classList.add('oculto');
  document.getElementById('login').classList.add('oculto');
  document.getElementById('tienda').classList.remove('oculto');
  document.getElementById('carrito').classList.remove('oculto');

  document.getElementById('mensaje-login').textContent = '';
  document.getElementById('mensaje-compra').textContent = '';
}

// Carga los medios de pago del cliente en el selector.
async function cargarMediosDePago() {
  try {
    const respuesta = await fetch('/api/clientes/' + estado.clienteId, { headers: authHeaders() });
    const cliente = await respuesta.json();
    const selector = document.getElementById('medio-pago');
    selector.innerHTML = "<option value=''>Seleccionar</option>";

    (cliente.formaPago || '').split(',').forEach((medio) => {
      const valor = medio.trim();
      if (!valor) {
        return;
      }
      const opcion = document.createElement('option');
      opcion.value = valor;
      opcion.textContent = valor;
      selector.appendChild(opcion);
    });
  } catch (error) {
    console.error(error);
  }
}

// Aplica los datos de la sesión iniciada en el estado y la interfaz.
function aplicarSesion(datos) {
  estado.clienteId = datos.clienteId;
  estado.token = datos.token;
  estado.esInvitado = false;

  document.getElementById('login').classList.add('oculto');
  document.getElementById('btn-login').classList.add('oculto');
  mostrarBienvenida(datos.nombre);
}

// Procesa el login del usuario.
export async function iniciarSesion() {
  const mensaje = document.getElementById('mensaje-login');
  mensaje.textContent = '';

  const usuario = document.getElementById('usuario').value;
  const password = document.getElementById('password').value;

  try {
    const respuesta = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, password })
    });
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      mensaje.textContent = datos.mensaje;
      return;
    }

    aplicarSesion(datos);
    mensaje.textContent = 'Sesión iniciada: ' + datos.nombre;
    await cargarMediosDePago();
  } catch (error) {
    mensaje.textContent = 'Error al iniciar sesión';
    console.error(error);
  }
}