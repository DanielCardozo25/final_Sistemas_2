// Ruta de PDF: GET /api/pdf/:id protegida por token.

import express from 'express';
import { generarPDF } from '../controllers/pdf.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/:id', requireAuth, generarPDF);

export default router;