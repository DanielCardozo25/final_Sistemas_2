// Estado compartido de la aplicación y helpers de autenticación.

export const estado = {
  clienteId: null,
  esInvitado: true,
  token: null,
  productos: [],
  carrito: []
};

// Devuelve los headers de autenticación si hay token disponible.
export function authHeaders() {
  return estado.token ? { Authorization: `Bearer ${estado.token}` } : {};
}

// Construye los headers JSON combinados con los de autenticación.
export function headersJson() {
  return Object.assign({ 'Content-Type': 'application/json' }, authHeaders());
}