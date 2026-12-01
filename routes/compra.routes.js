// Ruta de compras: POST /api/compra protegida por token.

import express from 'express';
import { realizarCompra } from '../controllers/compra.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/', requireAuth, realizarCompra);

export default router;