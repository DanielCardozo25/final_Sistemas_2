// Prueba de humo de la API usando fetch nativo.
// Cubre: login (migración y re-login), compra con descuento de stock/saldo,
// listado de tickets, tickets de otro cliente (403) y no exposición de la clave.

const BASE = process.env.SMOKE_URL || 'http://localhost:3000';
const USUARIO = process.env.SMOKE_USER;
const PASSWORD = process.env.SMOKE_PASS;

let fallos = 0;
const respuestas = [];

function check(nombre, condicion, detalle = '') {
  if (condicion) {
    console.log(`  OK  ${nombre}`);
    return;
  }
  fallos += 1;
  console.log(`  FALLO ${nombre} ${detalle}`);
}

function headersJson(extra = {}) {
  return Object.assign({ 'Content-Type': 'application/json' }, extra);
}

function registrar(cuerpo) {
  respuestas.push(JSON.stringify(cuerpo));
  return cuerpo;
}

async function login(usuario, password) {
  const respuesta = await fetch(`${BASE}/api/auth`, {
    method: 'POST',
    headers: headersJson(),
    body: JSON.stringify({ usuario, password })
  });
  return { status: respuesta.status, cuerpo: registrar(await respuesta.json()) };
}

async function obtenerCliente(clienteId, token) {
  const respuesta = await fetch(`${BASE}/api/clientes/${clienteId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return { status: respuesta.status, cuerpo: registrar(await respuesta.json()) };
}

async function obtenerProducto(productoId) {
  const respuesta = await fetch(`${BASE}/api/productos/${productoId}`);
  return { status: respuesta.status, cuerpo: registrar(await respuesta.json()) };
}

async function listarTickets(clienteId, token) {
  const respuesta = await fetch(`${BASE}/api/tickets/cliente/${clienteId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return { status: respuesta.status, cuerpo: registrar(await respuesta.json()) };
}

async function comprar(token, carrito) {
  const respuesta = await fetch(`${BASE}/api/compra`, {
    method: 'POST',
    headers: headersJson({ Authorization: `Bearer ${token}` }),
    body: JSON.stringify({ carrito })
  });
  return { status: respuesta.status, cuerpo: registrar(await respuesta.json()) };
}

// Obtiene el id de otro cliente para probar el 403 (vía env o listado admin).
async function obtenerOtroClienteId(clienteId) {
  if (process.env.SMOKE_OTHER_CLIENTE_ID) {
    return process.env.SMOKE_OTHER_CLIENTE_ID;
  }
  if (!process.env.ADMIN_API_KEY) {
    return null;
  }
  const respuesta = await fetch(`${BASE}/api/clientes`, {
    headers: { 'x-admin-key': process.env.ADMIN_API_KEY }
  });
  if (!respuesta.ok) {
    return null;
  }
  const clientes = await respuesta.json();
  const otro = clientes.find((cliente) => String(cliente._id) !== String(clienteId));
  return otro ? otro._id : null;
}

async function main() {
  if (!USUARIO || !PASSWORD) {
    console.error('Defina SMOKE_USER y SMOKE_PASS (y opcionalmente SMOKE_URL).');
    process.exit(2);
  }

  console.log(`Smoke test contra ${BASE}`);

  // 1) Login: el primero migra la clave a hash; el segundo compara contra el hash.
  const login1 = await login(USUARIO, PASSWORD);
  check('primer login responde 200', login1.status === 200, `status ${login1.status}`);
  check('primer login devuelve token', !!login1.cuerpo.token);

  const login2 = await login(USUARIO, PASSWORD);
  check('segundo login (contra hash) responde 200', login2.status === 200, `status ${login2.status}`);
  check('segundo login devuelve token', !!login2.cuerpo.token);
  check('login no expone clave', !JSON.stringify(login2.cuerpo).includes('"clave"'));

  const token = login1.cuerpo.token;
  const clienteId = login1.cuerpo.clienteId;

  // 2) Perfil y datos base.
  const perfilAntes = await obtenerCliente(clienteId, token);
  check('perfil propio responde 200', perfilAntes.status === 200, `status ${perfilAntes.status}`);
  check('perfil no expone clave', !JSON.stringify(perfilAntes.cuerpo).includes('"clave"'));

  const productos = await fetch(`${BASE}/api/productos`).then((respuesta) => respuesta.json());
  const producto = Array.isArray(productos)
    ? productos.find((item) => item.stock > 0 && item.precio <= perfilAntes.cuerpo.saldo)
    : null;

  if (!producto) {
    check('hay un producto con stock para comprar', false, 'no hay stock disponible');
  } else {
    const stockAntes = producto.stock;
    const saldoAntes = perfilAntes.cuerpo.saldo;

    // 3) Compra y verificación de descuentos.
    const compra = await comprar(token, [{ productoId: producto._id, cantidad: 1 }]);
    check('compra responde 200', compra.status === 200, `status ${compra.status}`);
    check('compra devuelve ticket', !!compra.cuerpo.ticket);

    if (compra.cuerpo.ticket) {
      const ticketNuevo = compra.cuerpo.ticket;

      const productoDespues = await obtenerProducto(producto._id);
      const perfilDespues = await obtenerCliente(clienteId, token);

      check('el stock bajó en 1', productoDespues.cuerpo.stock === stockAntes - 1,
        `antes ${stockAntes}, despues ${productoDespues.cuerpo.stock}`);
      check('el saldo bajó por el total', perfilDespues.cuerpo.saldo === saldoAntes - ticketNuevo.total,
        `antes ${saldoAntes}, despues ${perfilDespues.cuerpo.saldo}`);

      // 4) Listado de tickets: 200 y aparece el ticket nuevo.
      const tickets = await listarTickets(clienteId, token);
      check('listado de tickets responde 200', tickets.status === 200, `status ${tickets.status}`);
      const aparece = Array.isArray(tickets.cuerpo) &&
        tickets.cuerpo.some((ticket) => ticket.nroTicket === ticketNuevo.nroTicket);
      check('el ticket nuevo aparece en el listado', aparece);

      // 5) Otro cliente no puede ver estos tickets (403).
      const otroId = await obtenerOtroClienteId(clienteId);
      if (otroId) {
        const ajeno = await listarTickets(otroId, token);
        check('tickets de otro cliente responden 403', ajeno.status === 403, `status ${ajeno.status}`);
      } else {
        console.log('  (se omite 403: defina SMOKE_OTHER_CLIENTE_ID o ADMIN_API_KEY)');
      }

      // 6) Cerrar sesión y volver a entrar con la misma clave.
      const login3 = await login(USUARIO, PASSWORD);
      check('re-login tras la compra responde 200', login3.status === 200, `status ${login3.status}`);
      check('re-login devuelve token', !!login3.cuerpo.token);
    }
  }

  // 7) Ninguna respuesta expone el campo clave.
  const exponeClave = respuestas.some((respuesta) => respuesta.includes('"clave"'));
  check('ninguna respuesta incluye el campo clave', !exponeClave);

  console.log('');
  if (fallos === 0) {
    console.log('Smoke test OK');
    process.exit(0);
  }
  console.log(`Smoke test con ${fallos} fallo(s)`);
  process.exit(1);
}

main().catch((error) => {
  console.error('Error ejecutando el smoke test:', error);
  process.exit(1);
});