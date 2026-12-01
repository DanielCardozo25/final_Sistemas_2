// Punto de entrada: importa los módulos y registra los eventos de la interfaz.

import { cargarProductos } from './productos.js';
import { iniciarSesion, cerrarSesion } from './sesion.js';
import { prepararPago, confirmarPago } from './compra.js';
import { confirmarCambioClave } from './perfil.js';

// Cierra un modal por id.
function cerrarModal(id) {
  document.getElementById(id).classList.add('oculto');
}

// Registro de eventos de la interfaz.
function registrarEventos() {
  document.getElementById('btn-login').addEventListener('click', () => {
    document.getElementById('login').classList.toggle('oculto');
  });

  document.getElementById('btn-do-login').addEventListener('click', iniciarSesion);
  document.getElementById('btn-logout').addEventListener('click', cerrarSesion);
  document.getElementById('btn-comprar').addEventListener('click', prepararPago);
  document.getElementById('btn-confirmar-pago').addEventListener('click', confirmarPago);
  document.getElementById('btn-confirmar-clave').addEventListener('click', confirmarCambioClave);

  document.getElementById('btn-cambiar-clave').addEventListener('click', () => {
    document.getElementById('btn-cambiar-clave').classList.add('oculto');
    document.getElementById('cambio-clave').classList.remove('oculto');
  });

  document.getElementById('modal-cerrar').addEventListener('click', () => cerrarModal('modal-exito'));
  document.getElementById('modal-ok').addEventListener('click', () => cerrarModal('modal-exito'));
  document.getElementById('modal-stock-cerrar').addEventListener('click', () => cerrarModal('modal-stock'));
  document.getElementById('modal-stock-ok').addEventListener('click', () => cerrarModal('modal-stock'));
  document.getElementById('modal-clave-cerrar').addEventListener('click', () => cerrarModal('modal-clave'));
  document.getElementById('modal-clave-ok').addEventListener('click', () => cerrarModal('modal-clave'));
}

// Inicialización de la aplicación.
registrarEventos();
cargarProductos();