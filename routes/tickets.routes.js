// Rutas de tickets: ambas protegidas por token y limitadas al cliente autenticado.

import express from 'express';
import { ticketsPorCliente, obtenerTicket } from '../controllers/ticket.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/cliente/:clienteId', requireAuth, ticketsPorCliente);
router.get('/:id', requireAuth, obtenerTicket);

export default router;