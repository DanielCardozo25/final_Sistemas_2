// Carrito de compra: agregar, quitar y dibujar los items.

import { estado } from './estado.js';

// Agrega una unidad del producto al carrito, respetando el stock.
export function agregarAlCarrito(productoId) {
  const producto = estado.productos.find((item) => item._id === productoId);
  const itemEnCarrito = estado.carrito.find((item) => item.productoId === productoId);

  if (itemEnCarrito) {
    if (itemEnCarrito.cantidad >= producto.stock) {
      document.getElementById('modal-stock').classList.remove('oculto');
      return;
    }
    itemEnCarrito.cantidad += 1;
  } else {
    if (producto.stock < 1) {
      document.getElementById('modal-stock').classList.remove('oculto');
      return;
    }
    estado.carrito.push({ productoId: producto._id, nombre: producto.nombre, precio: producto.precio, cantidad: 1 });
  }

  mostrarCarrito();
}

// Dibuja un item del carrito con su botón de quitar.
function dibujarItemCarrito(item, index) {
  const div = document.createElement('div');
  div.className = 'carrito-item';

  const info = document.createElement('div');
  info.innerHTML = '<strong>' + item.nombre + '</strong><br><small>$' + item.precio + ' x ' + item.cantidad + '</small>';

  const boton = document.createElement('button');
  boton.textContent = 'Quitar';
  boton.addEventListener('click', () => quitarDelCarrito(index));

  div.appendChild(info);
  div.appendChild(boton);
  return div;
}

// Dibuja el carrito y actualiza el total.
export function mostrarCarrito() {
  const contenedor = document.getElementById('carrito-items');
  contenedor.innerHTML = '';
  let subtotal = 0;

  estado.carrito.forEach((item, index) => {
    subtotal += item.precio * item.cantidad;
    contenedor.appendChild(dibujarItemCarrito(item, index));
  });

  document.getElementById('total').textContent = subtotal;
  if (estado.carrito.length === 0) {
    document.getElementById('pago').classList.add('oculto');
  }
}

// Quita un item del carrito por su posición.
export function quitarDelCarrito(index) {
  estado.carrito.splice(index, 1);
  mostrarCarrito();
}