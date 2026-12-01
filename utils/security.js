// Utilidades de seguridad: normalización de texto, hash de contraseñas y tokens firmados.
// Todo se resuelve con el módulo nativo `crypto`, sin dependencias externas.

import crypto from 'crypto';

const ITERACIONES_SCRYPT = 64;
const TAMANO_SAL = 16;
const DURACION_TOKEN_MS = 2 * 60 * 60 * 1000;

// Normaliza texto para comparar claves: quita acentos y pasa a minúsculas.
export function normalize(texto) {
  return (texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

// Genera un hash con sal aleatoria en el formato "scrypt$sal$hash".
export function hashPassword(textoPlano) {
  const sal = crypto.randomBytes(TAMANO_SAL).toString('hex');
  const hash = crypto.scryptSync(normalize(textoPlano), sal, ITERACIONES_SCRYPT).toString('hex');
  return `scrypt$${sal}$${hash}`;
}

// Indica si una clave guardada ya está hasheada.
export function isHashed(claveGuardada) {
  return typeof claveGuardada === 'string' && claveGuardada.startsWith('scrypt$');
}

// Verifica una clave contra el valor guardado, soportando texto plano (modo legado).
// Nunca lanza: ante un hash malformado o un error de crypto devuelve false.
export function verifyPassword(textoPlano, claveGuardada) {
  try {
    if (typeof claveGuardada !== 'string') {
      return false;
    }
    if (!isHashed(claveGuardada)) {
      return normalize(claveGuardada) === normalize(textoPlano);
    }
    const [, sal, hash] = claveGuardada.split('$');
    if (!sal || !hash) {
      return false;
    }
    const hashCalculado = crypto.scryptSync(normalize(textoPlano), sal, ITERACIONES_SCRYPT);
    const hashGuardado = Buffer.from(hash, 'hex');
    if (hashGuardado.length !== hashCalculado.length) {
      return false;
    }
    return crypto.timingSafeEqual(hashGuardado, hashCalculado);
  } catch (error) {
    console.error('Error verificando clave:', error);
    return false;
  }
}

// Firma el contenido con HMAC-SHA256 usando TOKEN_SECRET.
function firmar(contenido) {
  return crypto.createHmac('sha256', process.env.TOKEN_SECRET || '').update(contenido).digest('base64url');
}

// Crea un token con el id del cliente y su expiración.
export function signToken(clienteId) {
  const payload = {
    sub: String(clienteId),
    exp: Date.now() + DURACION_TOKEN_MS
  };
  const cuerpo = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${cuerpo}.${firmar(cuerpo)}`;
}

// Valida firma y expiración; devuelve el payload o null.
export function verifyToken(token) {
  if (!process.env.TOKEN_SECRET || typeof token !== 'string') {
    return null;
  }
  const partes = token.split('.');
  if (partes.length !== 2) {
    return null;
  }
  const [cuerpo, firma] = partes;
  const firmaEsperada = firmar(cuerpo);
  const firmaRecibida = Buffer.from(firma);
  const firmaValida = Buffer.from(firmaEsperada);
  if (firmaRecibida.length !== firmaValida.length || !crypto.timingSafeEqual(firmaRecibida, firmaValida)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(cuerpo, 'base64url').toString('utf8'));
    if (!payload || typeof payload.exp !== 'number' || payload.exp < Date.now() || !payload.sub) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

// Comparación en tiempo constante entre dos valores como texto.
export function safeEqual(valorA, valorB) {
  const bufferA = Buffer.from(String(valorA));
  const bufferB = Buffer.from(String(valorB));
  if (bufferA.length !== bufferB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufferA, bufferB);
}