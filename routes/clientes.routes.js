// Rutas de clientes.
// El listado y el CRUD requieren administración; el detalle y el cambio de clave requieren token.

import express from 'express';
import { listarClientes, obtenerCliente, crearCliente, actualizarCliente, eliminarCliente, cambiarClave } from '../controllers/cliente.controller.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/', requireAdmin, listarClientes);
router.get('/:id', requireAuth, obtenerCliente);
router.post('/', requireAdmin, crearCliente);
router.put('/:id', requireAdmin, actualizarCliente);
router.delete('/:id', requireAdmin, eliminarCliente);
router.put('/:id/clave', requireAuth, cambiarClave);

export default router;