import express from 'express';
import { listarProductos, obtenerProducto, crearProducto, actualizarProducto, eliminarProducto } from '../controllers/producto.controller.js';
import { requireAdmin } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/', listarProductos);
router.get('/:id', obtenerProducto);
router.post('/', requireAdmin, crearProducto);
router.put('/:id', requireAdmin, actualizarProducto);
router.delete('/:id', requireAdmin, eliminarProducto);

export default router;
