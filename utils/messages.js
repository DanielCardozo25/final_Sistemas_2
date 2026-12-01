// Mensajes de la API centralizados para mantener un tono y formato consistentes.
// Los mensajes que dependen de datos se exponen como funciones.

export const MENSAJES = {
  // Autenticación y autorización
  NO_AUTORIZADO: 'No autorizado',
  ADMIN_NO_CONFIGURADO: 'Administración no configurada',
  ADMIN_KEY_INVALIDA: 'Clave de administración inválida',
  DEMASIADOS_INTENTOS: 'Demasiados intentos. Espere un minuto',
  CREDENCIALES_INVALIDAS: 'Credenciales inválidas',
  TOKEN_SECRET_FALTANTE: 'TOKEN_SECRET no configurado',
  USUARIO_PASSWORD_REQUERIDOS: 'Usuario y contraseña son requeridos',
  ERROR_LOGIN: 'Error al iniciar sesión',

  // Clientes
  CLIENTE_NO_ENCONTRADO: 'Cliente no encontrado',
  CLIENTE_ELIMINADO: 'Cliente eliminado',
  CLAVE_ACTUAL_INCORRECTA: 'Clave actual incorrecta',
  CLAVE_ACTUALIZADA: 'Clave actualizada',
  ERROR_CLIENTES: 'Error al obtener clientes',
  ERROR_CREAR_CLIENTE: 'Error al crear cliente',
  ERROR_ACTUALIZAR_CLIENTE: 'Error al actualizar cliente',
  ERROR_ELIMINAR_CLIENTE: 'Error al eliminar cliente',
  ERROR_CAMBIAR_CLAVE: 'Error al actualizar clave',
  NO_VER_OTRO_CLIENTE: 'No puede ver datos de otro cliente',

  // Productos
  PRODUCTO_NO_ENCONTRADO: (id) => `Producto no encontrado: ${id}`,
  PRODUCTO_ELIMINADO: 'Producto eliminado',
  ERROR_PRODUCTOS: 'Error al obtener productos',
  ERROR_CREAR_PRODUCTO: 'Error al crear producto',
  ERROR_ACTUALIZAR_PRODUCTO: 'Error al actualizar producto',
  ERROR_ELIMINAR_PRODUCTO: 'Error al eliminar producto',

  // Compras
  CARRITO_REQUERIDO: 'Carrito requerido',
  CANTIDAD_INVALIDA: 'Cantidad inválida',
  STOCK_INSUFICIENTE: (nombre, disponible) => `Stock insuficiente para ${nombre}. Disponible: ${disponible}`,
  STOCK_INSUFICIENTE_SIN_DETALLE: (nombre) => `Stock insuficiente para ${nombre}`,
  SALDO_INSUFICIENTE: (saldo, total) => `Saldo insuficiente. Saldo: ${saldo}, Total: ${total}`,
  COMPRA_EXITOSA: 'Compra realizada con éxito',
  ERROR_COMPRA: 'Error al procesar compra',

  // Tickets y PDF
  TICKET_NO_ENCONTRADO: 'Ticket no encontrado',
  ERROR_TICKETS: 'Error al obtener tickets',
  NO_VER_TICKET_OTRO_CLIENTE: 'No puede ver tickets de otro cliente',
  NO_VER_TICKETS_OTRO_CLIENTE: 'No puede ver los tickets de otro cliente',
  NO_DESCARGAR_TICKET_OTRO_CLIENTE: 'No puede descargar tickets de otro cliente',
  PDFMONKEY_NO_CONFIGURADO: 'PDFMonkey no configurado',
  ERROR_CREAR_DOCUMENTO: 'Error al crear documento',
  ERROR_GENERAR_PDF: 'Fallo al generar PDF',
  TIMEOUT_PDF: 'Timeout generando PDF',
  ERROR_PDF: 'Error al generar PDF'
};