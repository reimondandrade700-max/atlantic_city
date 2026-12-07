const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function pedir(ruta, opciones = {}) {
  const res = await fetch(API_URL + ruta, {
    headers: { 'Content-Type': 'application/json' },
    ...opciones
  });
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.message || 'Error al conectar con el servidor');
  }
  return json.data;
}

export async function iniciarSesion(usuario, password) {
  return pedir('/login', {
    method: 'POST',
    body: JSON.stringify({ usuario, password })
  });
}

export async function getDashboard() {
  return pedir('/dashboard');
}

export async function getClientes(busqueda) {
  return pedir('/clientes?busqueda=' + encodeURIComponent(busqueda || ''));
}

export async function getCliente(id) {
  return pedir('/clientes/' + id);
}

export async function getSegmentos(nivel, preferencia, visitasMin, gastoMin) {
  let ruta = '/segmentos?nivel=' + nivel + '&preferencia=' + preferencia;
  if (visitasMin !== '' && visitasMin != null) ruta += '&visitasMin=' + visitasMin;
  if (gastoMin !== '' && gastoMin != null) ruta += '&gastoMin=' + gastoMin;
  return pedir(ruta);
}

export async function crearCliente(cliente) {
  return pedir('/clientes', {
    method: 'POST',
    body: JSON.stringify(cliente)
  });
}

export async function actualizarCliente(id, cliente) {
  return pedir('/clientes/' + id, {
    method: 'PUT',
    body: JSON.stringify(cliente)
  });
}

export async function getReportes() {
  return pedir('/reportes');
}

export async function getPromociones() {
  return pedir('/promociones');
}

export async function crearPromocion(promo) {
  return pedir('/promociones', {
    method: 'POST',
    body: JSON.stringify(promo)
  });
}

export async function getIncidencias() {
  return pedir('/incidencias');
}

export async function crearIncidencia(incidencia) {
  return pedir('/incidencias', {
    method: 'POST',
    body: JSON.stringify(incidencia)
  });
}

export async function actualizarIncidencia(id, estado) {
  return pedir('/incidencias/' + id, {
    method: 'PUT',
    body: JSON.stringify({ estado })
  });
}
