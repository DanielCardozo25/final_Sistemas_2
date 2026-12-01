# Tienda de Insumos Informáticos — Monografía Cloud & E-Commerce

**Lenguaje:** JavaScript (Node.js & Express) — módulos ES (`"type": "module"`)

**Repositorio GitHub:** [COMPLETAR]

Aplicación web full-stack de comercio electrónico desarrollada como caso de estudio práctico para una monografía académica. Su objetivo principal es demostrar la implementación real y la convergencia de los tres modelos de computación en la nube (**SaaS, PaaS e IaaS**) en un entorno de producción simulado.

Incluye catálogo de productos con stock en tiempo real, carrito de compra, autenticación de clientes con token firmado, perfil con historial de compras, cambio de contraseña, registro de tickets numerados y generación de comprobantes PDF.

---

## ☁️ 1. Arquitectura y Modelos de Nube Aplicados

```
+---------------------------------------------------------------+
|                      CAPA SaaS (Software)                     |
|         PDFMonkey (Generación automatizada de tickets PDF)    |
+---------------------------------------------------------------+
                                |
                                v
+---------------------------------------------------------------+
|                      CAPA PaaS (Plataforma)                   |
|     Render (Hosting Node.js/Express) + MongoDB Atlas (DBaaS)  |
+---------------------------------------------------------------+
                                |
                                v
+---------------------------------------------------------------+
|                     CAPA IaaS (Infraestructura)               |
|        VM Linux alquilada a un proveedor (red, SO y proceso)  |
+---------------------------------------------------------------+
```

* **SaaS (Software as a Service):** **PDFMonkey** provee el servicio listo para usar de renderizado y conversión de datos en documentos PDF oficiales para los tickets de compra. La integración se realiza mediante la API REST de PDFMonkey (`POST /api/v1/documents` y consultas de estado hasta obtener el `download_url`).
* **PaaS (Platform as a Service):** **Render** automatiza el despliegue del código backend y la gestión del servidor web Node.js/Express. En paralelo, **MongoDB Atlas** gestiona la base de datos documental en la nube (DBaaS).
* **IaaS (Infrastructure as a Service):** **máquina virtual (VPS) alquilada a un proveedor de nube** (por ejemplo AWS EC2, DigitalOcean o Azure VM). El cliente administra el sistema operativo, las interfaces de red, las variables de entorno y la ejecución del proceso Node.js. En este proyecto el aprovisionamiento se automatiza con `deploy-vm/` (sin Docker).

> **Aclaración:** el entorno local de desarrollo **no es IaaS**. Se ejecuta sobre un equipo propio y se denomina **on-premise**. IaaS implica infraestructura (cómputo, almacenamiento y red) provista como servicio por un proveedor externo.

### Nube pública vs. privada

| Modelo | Componentes en este proyecto | Responsabilidad del cliente |
|--------|------------------------------|-----------------------------|
| **Nube pública** | Render (PaaS), MongoDB Atlas (DBaaS), PDFMonkey (SaaS), VM del proveedor (IaaS) | Configurar variables de entorno, clave de administración y `TOKEN_SECRET`; no exponer credenciales |
| **Privada / on-premise** | Equipo local de desarrollo y, en su caso, servidor físico propio | Administrar SO, red, cortafuegos, respaldos y actualizaciones |

En el **modelo de responsabilidad compartida** el proveedor responde por la disponibilidad y seguridad *de* la nube; el cliente responde por la seguridad *en* la nube: secretos, control de acceso (menor privilegio), cifrado de datos sensibles y parches del sistema.

---

## 🧰 2. Stack Tecnológico

| Capa | Tecnología |
|------|------------|
| Backend | Node.js + Express 4 |
| Base de datos | MongoDB Atlas (Mongoose 8) |
| Frontend | HTML5 + CSS3 + JavaScript puro (Fetch API) |
| Autenticación | Token HMAC-SHA256 propio (módulo `crypto`, sin librerías) |
| Contraseñas | `crypto.scrypt` con sal aleatoria |
| PDF | PDFMonkey (SaaS) vía `fetch` nativo |
| Configuración | `dotenv` |
| CORS | `cors` (cerrado salvo `ALLOWED_ORIGIN`) |

Dependencias declaradas en `package.json`: `cors`, `dotenv`, `express`, `mongoose`. Scripts disponibles: `npm start` y `npm run dev` (ambos ejecutan `node server.js`). No se agregaron dependencias nuevas.

---

## 📂 3. Estructura de Archivos del Proyecto

```text
tienda-insumos-informaticos/
├── public/
│   ├── index.html        # Vista principal: catálogo, carrito, login, perfil y modales
│   ├── css/
│   │   └── style.css     # Estilos CSS vainilla minimalistas
│   └── js/
│       └── app.js        # Lógica del cliente: sesión, token, carrito, compra, perfil y PDF
├── models/
│   ├── Cliente.js        # Esquema de Mongoose para clientes, mail, clave y saldo
│   ├── Producto.js       # Esquema de Mongoose para inventario y stock
│   ├── Ticket.js         # Esquema de Mongoose para comprobantes
│   └── Contador.js       # Contador atómico de numeración de tickets
├── controllers/
│   ├── auth.controller.js      # Login, token y migración perezosa de claves
│   ├── cliente.controller.js   # CRUD de clientes (admin) y cambio de clave
│   ├── producto.controller.js  # CRUD de productos
│   ├── compra.controller.js    # Validación, stock atómico, saldo y ticket
│   ├── ticket.controller.js    # Consulta de tickets propios
│   └── pdf.controller.js       # Generación del PDF del ticket vía PDFMonkey
├── routes/
│   ├── auth.routes.js          # POST /api/auth (límite de intentos)
│   ├── clientes.routes.js      # /api/clientes
│   ├── productos.routes.js     # /api/productos
│   ├── compra.routes.js        # POST /api/compra
│   ├── tickets.routes.js       # /api/tickets
│   └── pdf.routes.js           # GET /api/pdf/:id
├── middlewares/
│   ├── auth.middleware.js      # requireAuth (token) y requireAdmin (x-admin-key)
│   └── loginRateLimit.js       # 5 intentos por minuto por IP
├── utils/
│   └── security.js             # normalize, hash/verify de clave, sign/verify de token
├── config/
│   └── db.js             # Conexión a MongoDB Atlas (base `tienda_insumos_db`)
├── scripts/
│   └── smoke-test.js     # Pruebas de humo con fetch nativo
├── deploy-vm/
│   ├── setup-vm.sh       # Aprovisionamiento Ubuntu (Node LTS + repo + npm install)
│   └── tienda.service    # Unidad systemd
├── tickets_compra/       # Archivos .txt de respaldo por compra (excluidos de Git)
├── render.yaml           # Definición del servicio web para Render
├── .env.example          # Plantilla de variables de entorno
├── .env                  # Variables de entorno secretas (Ocultas en Git)
├── .gitignore            # Archivos excluidos del control de versiones
├── package.json          # Dependencias y scripts de Node.js
└── server.js             # Punto de entrada principal de la aplicación Express
```

---

## ⚙️ 4. Configuración

Copiar `.env.example` a `.env` y completar los valores:

| Variable | Descripción |
|----------|-------------|
| `MONGO_URI` | Cadena de conexión de MongoDB Atlas |
| `PORT` | Puerto del servidor (por defecto `3000`) |
| `PDFMONKEY_API_KEY` | Token de API de PDFMonkey |
| `PDFMONKEY_TEMPLATE_ID` | Identificador de la plantilla PDF |
| `TOKEN_SECRET` | Secreto HMAC para firmar los tokens de sesión |
| `ADMIN_API_KEY` | Clave de administración (header `x-admin-key`) |
| `ALLOWED_ORIGIN` | Origen CORS permitido; vacío = CORS cerrado |

`.gitignore` excluye `.env` y `tickets_compra/`; no se versionan secretos ni respaldos locales.

---

## 🚀 5. Despliegue

### 5.1 Ejecución local (on-premise)

```bash
npm install
npm start
```

Servidor en `http://localhost:3000`. Health check: `GET /health`.

### 5.2 Producción en Render (PaaS)

1. Conectar el repositorio en Render y crear un servicio **Web** de tipo Node.
2. `render.yaml` define build `npm install`, start `npm start` y `healthCheckPath: /health`.
3. Cargar las variables de entorno (`sync: false`): `MONGO_URI`, `PORT`, `PDFMONKEY_API_KEY`, `PDFMONKEY_TEMPLATE_ID`, `TOKEN_SECRET`, `ADMIN_API_KEY`, `ALLOWED_ORIGIN`.
4. URL oficial en producción: [COMPLETAR]

### 5.3 Producción en VM Linux (IaaS)

Sobre una VM Ubuntu alquilada a un proveedor:

```bash
git clone <repo> /opt/tienda-insumos-informaticos
cd /opt/tienda-insumos-informaticos
cp .env.example .env   # completar valores
npm install
sudo cp deploy-vm/tienda.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now tienda
```

O automatizar el aprovisionamiento con `deploy-vm/setup-vm.sh` (instala Node LTS, clona el repo y ejecuta `npm install`). Sin Docker.

---

## 🔌 6. API REST

| Método | Endpoint | Autenticación | Descripción |
|--------|----------|---------------|-------------|
| GET | `/health` | Pública | Estado y uptime |
| GET | `/api/productos` | Pública | Lista todos los productos |
| GET | `/api/productos/:id` | Pública | Obtiene un producto |
| POST | `/api/productos` | `x-admin-key` | Crea un producto |
| PUT | `/api/productos/:id` | `x-admin-key` | Actualiza un producto |
| DELETE | `/api/productos/:id` | `x-admin-key` | Elimina un producto |
| GET | `/api/clientes` | `x-admin-key` | Lista nombre y apellido |
| GET | `/api/clientes/:id` | Bearer (propio) | Obtiene el cliente autenticado |
| POST | `/api/clientes` | `x-admin-key` | Crea un cliente |
| PUT | `/api/clientes/:id` | `x-admin-key` | Actualiza un cliente |
| DELETE | `/api/clientes/:id` | `x-admin-key` | Elimina un cliente |
| PUT | `/api/clientes/:id/clave` | Bearer (propio) | Cambia la contraseña |
| POST | `/api/auth` | Pública (rate limit) | Login; devuelve `token`, `clienteId`, `nombre` |
| POST | `/api/compra` | Bearer | Procesa la compra del cliente del token |
| GET | `/api/tickets/cliente/:clienteId` | Bearer | Tickets del cliente del token |
| GET | `/api/tickets/:id` | Bearer (propio) | Obtiene un ticket |
| GET | `/api/pdf/:id` | Bearer (propio) | Genera el PDF y devuelve `downloadUrl` |

---

## 🗄️ 7. Esquema de Base de Datos (`tienda_insumos_db`)

### Colección: `productos`
```json
{
  "_id": "ObjectId('...')",
  "nombre": "Placa de Video NVIDIA RTX 3060",
  "precio": 250000.00,
  "stock": 12,
  "imagen": "https://ejemplo.com/rtx3060.jpg"
}
```

### Colección: `clientes`
```json
{
  "_id": "ObjectId('...')",
  "nombre": "Carlos",
  "apellido": "Gómez",
  "mail": "carlos.gomez@mail.com",
  "formaPago": "saldo,transferencia",
  "saldo": 500000.00,
  "clave": "scrypt$<sal>$<hash>"
}
```

> `formaPago` admite varios medios separados por coma; el login los carga en el selector de pago. La `clave` se almacena como hash `scrypt$sal$hash` (sal aleatoria). Las claves en texto plano se migran automáticamente al primer login correcto.

### Colección: `tickets`
```json
{
  "_id": "ObjectId('...')",
  "nroTicket": 10042,
  "clienteId": "ObjectId('...')",
  "clienteNombre": "Carlos Gómez",
  "fecha": "03/11/2026",
  "hora": "12:00:00",
  "formaPago": "saldo",
  "items": [
    {
      "productoId": "ObjectId('...')",
      "nombre": "Memoria RAM 8GB",
      "cantidad": 2,
      "precioUnitario": 35000,
      "subtotalLinea": 70000
    }
  ],
  "totalArticulos": 2,
  "total": 70000.00
}
```

### Colección: `contadores`
```json
{
  "_id": "ticket",
  "seq": 10042
}
```

> `nroTicket` es único y se obtiene de forma atómica con `findOneAndUpdate` + `$inc` sobre este contador.

---

## 🔐 8. Seguridad Implementada

* **Contraseñas:** hash con `crypto.scrypt` y sal aleatoria de 16 bytes, formato `scrypt$sal$hash`; verificación con `timingSafeEqual`. Se mantiene la normalización de acentos y mayúsculas. Migración perezosa de claves en texto plano al primer ingreso correcto. El campo `clave` **nunca** se devuelve en respuestas de la API.
* **Autenticación:** token firmado con HMAC-SHA256 (`TOKEN_SECRET`), expiración de 2 horas, sin librerías. Middleware `requireAuth` valida `Authorization: Bearer <token>`. Cada cliente solo accede a sus propios recursos usando el `clienteId` del token (no el del body/URL).
* **Administración:** operaciones sensibles (`POST/PUT/DELETE` de productos y `POST/PUT/GET/DELETE` de clientes) requieren el header `x-admin-key` contra `ADMIN_API_KEY`; si la variable no está definida, se responde `403`. Principio de menor privilegio.
* **Endurecimiento:** `x-powered-by` deshabilitado, `express.json({ limit: '100kb' })`, límite de 5 intentos de login por minuto e IP, cantidades validadas como enteros positivos y descuento de stock con actualización atómica condicional (`stock >= cantidad`) para evitar sobreventa. CORS cerrado salvo `ALLOWED_ORIGIN`.
* **Responsabilidad compartida:** el proveedor asegura la infraestructura; el cliente protege secretos (`TOKEN_SECRET`, `ADMIN_API_KEY`), controla el acceso y mantiene el SO actualizado.

---

## 🧪 9. Pruebas

### Flujo de compra

1. **Consulta inicial:** al cargar `/`, el cliente obtiene los productos con precios y `stock` en tiempo real.
2. **Autenticación:** el usuario inicia sesión con su mail (o `nombre.apellido`) y su clave; el backend devuelve un token y el frontend lo envía en cada petición protegida.
3. **Selección:** el carrito impide superar el stock y muestra el modal correspondiente.
4. **Validación y ejecución:** el backend valida carrito, productos, stock y saldo; descuenta stock de forma atómica, actualiza el saldo, registra el ticket y escribe un respaldo `.txt`.
5. **Comprobante PDF:** desde "Mis compras" se descarga el ticket; el backend lo solicita a PDFMonkey y entrega la URL.
6. **Perfil:** datos del cliente, cambio de contraseña e historial de compras.

### Smoke test automatizado

```bash
node scripts/smoke-test.js
```

Variables de entorno opcionales: `SMOKE_URL` (por defecto `http://localhost:3000`), `SMOKE_USER` y `SMOKE_PASS` (obligatorias). Verifica login correcto/incorrecto, compra con y sin token (401), modificación de producto sin `x-admin-key` (403) y que ninguna respuesta exponga el campo `clave`.

---

## 📝 Notas

* La autenticación es didáctica: token HMAC propio, sin JWT de terceros ni hash de contraseñas con librerías externas.
* El respaldo `.txt` es local (on-premise) y complementa al PDF generado en la nube (SaaS).
* Las URL de producción y el repositorio quedan como `[COMPLETAR]`.