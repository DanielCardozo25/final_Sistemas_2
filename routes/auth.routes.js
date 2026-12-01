// Ruta de autenticación: POST /api/auth con límite de intentos.

import express from 'express';
import { login } from '../controllers/auth.controller.js';
import { loginRateLimit } from '../middlewares/loginRateLimit.js';

const router = express.Router();

router.post('/', loginRateLimit, login);

export default router;