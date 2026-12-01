// Catálogo de productos: carga los datos y dibuja las tarjetas.

import { estado } from './estado.js';
import { agregarAlCarrito } from './carrito.js';

// Carga los productos desde la API.
export async function cargarProductos() {
  try {
    const respuesta = await fetch('/api/productos');
    estado.productos = await respuesta.json();
    mostrarProductos();
  } catch (error) {
    console.error('Error al cargar productos:', error);
  }
}

// Dibuja las tarjetas de producto.
export function mostrarProductos() {
  const contenedor = document.getElementById('productos');
  contenedor.innerHTML = '';

  estado.productos.forEach((producto) => {
    const card = document.createElement('div');
    card.className = 'producto-card';
    card.innerHTML =
      '<img src="' + producto.imagen + '" alt="' + producto.nombre + '">' +
      '<h3>' + producto.nombre + '</h3>' +
      '<p class="precio">$' + producto.precio + '</p>' +
      '<p class="stock">Stock disponible: ' + producto.stock + '</p>';

    const boton = document.createElement('button');
    boton.className = 'btn-agregar';
    boton.textContent = 'Agregar al carrito';
    boton.addEventListener('click', () => agregarAlCarrito(producto._id));

    card.appendChild(boton);
    contenedor.appendChild(card);
  });
}
