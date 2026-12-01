// Helpers de respuesta HTTP para que toda la API use el mismo formato:
// los errores siempre incluyen { mensaje } y, si corresponde, { error }.

export function responderError(res, status, mensaje, extra) {
  const cuerpo = { mensaje };
  if (extra) {
    Object.assign(cuerpo, extra);
  }
  return res.status(status).json(cuerpo);
}

export function responderOk(res, datos, status = 200) {
  return res.status(status).json(datos);
}