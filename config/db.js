// Conexión a MongoDB Atlas. La base de datos usada es "tienda_insumos_db".

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const NOMBRE_BASE_DATOS = 'tienda_insumos_db';

async function conectarDB() {
  try {
    const conexion = await mongoose.connect(process.env.MONGO_URI, {
      dbName: NOMBRE_BASE_DATOS
    });
    console.log(`MongoDB conectado: ${conexion.connection.host} - DB: ${NOMBRE_BASE_DATOS}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}

export default conectarDB;