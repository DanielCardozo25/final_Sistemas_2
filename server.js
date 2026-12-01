// Punto de entrada de la aplicación Express.
// Configura seguridad básica, CORS opcional, archivos estáticos y las rutas de la API.

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import conectarDB from './config/db.js';
import productosRoutes from './routes/productos.routes.js';
import compraRoutes from './routes/compra.routes.js';
import clientesRoutes from './routes/clientes.routes.js';
import authRoutes from './routes/auth.routes.js';
import ticketsRoutes from './routes/tickets.routes.js';
import pdfRoutes from './routes/pdf.routes.js';

dotenv.config();
conectarDB();

const app = express();
const PORT = process.env.PORT || 3000;

// Endurecimiento básico: no exponer el framework y limitar el tamaño del body.
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

// CORS cerrado por defecto; solo se habilita si ALLOWED_ORIGIN está definido.
if (process.env.ALLOWED_ORIGIN) {
  app.use(cors({ origin: process.env.ALLOWED_ORIGIN }));
}

app.use(express.static('public'));

// Health check para Render y para la VM.
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.use('/api/productos', productosRoutes);
app.use('/api/compra', compraRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketsRoutes);
app.use('/api/pdf', pdfRoutes);

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});