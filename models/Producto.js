// Esquema de Mongoose para la colección "productos".
// El _id se almacena como texto (los datos originales usan ids string), por eso se declara String.

import mongoose from 'mongoose';

const productoSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  nombre: { type: String, required: true },
  precio: { type: Number, required: true },
  stock: { type: Number, required: true },
  imagen: { type: String, required: true }
}, {
  collection: 'productos'
});

const Producto = mongoose.model('Producto', productoSchema);
export default Producto;