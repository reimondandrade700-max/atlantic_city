import { useEffect, useState } from 'react';
import { getIncidencias, crearIncidencia, actualizarIncidencia } from '../api.js';

function Incidencias() {
  const [incidencias, setIncidencias] = useState([]);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [cliente, setCliente] = useState('');
  const [asunto, setAsunto] = useState('');
  const [tipo, setTipo] = useState('Consulta');
  const [prioridad, setPrioridad] = useState('Media');

  const cargarIncidencias = async () => {
    setCargando(true);
    setError('');
    try {
      setIncidencias(await getIncidencias());
    } catch (error) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarIncidencias();
  }, []);

  const guardar = async (e) => {
    e.preventDefault();
    try {
      await crearIncidencia({ cliente, asunto, tipo, prioridad });
      setCliente('');
      setAsunto('');
      setTipo('Consulta');
      setPrioridad('Media');
      setMostrarForm(false);
      await cargarIncidencias();
    } catch (error) {
      setError(error.message);
    }
  };

  const resolver = async (id) => {
    try {
      await actualizarIncidencia(id, 'Resuelta');
      await cargarIncidencias();
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div>
      <div className="cabecera-pagina">
        <h1>Incidencias ({incidencias.length})</h1>
        <button onClick={() => setMostrarForm(!mostrarForm)}>Nueva incidencia</button>
      </div>

      {mostrarForm && (
        <form className="formulario" onSubmit={guardar}>
          <input
            placeholder="Nombre del cliente"
            value={cliente}
            onChange={(e) => setCliente(e.target.value)}
            required
          />
          <input
            placeholder="Asunto"
            value={asunto}
            onChange={(e) => setAsunto(e.target.value)}
            required
          />
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option>Consulta</option>
            <option>Queja</option>
            <option>Solicitud</option>
          </select>
          <select value={prioridad} onChange={(e) => setPrioridad(e.target.value)}>
            <option>Alta</option>
            <option>Media</option>
            <option>Baja</option>
          </select>
          <button type="submit">Guardar</button>
        </form>
      )}

      {cargando ? (
        <p>Cargando incidencias...</p>
      ) : error ? (
        <p className="error">{error}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Asunto</th>
              <th>Tipo</th>
              <th>Prioridad</th>
              <th>Estado</th>
              <th>Accion</th>
            </tr>
          </thead>
          <tbody>
            {incidencias.map((i) => (
              <tr key={i.id}>
                <td>{i.fecha}</td>
                <td>{i.cliente}</td>
                <td>{i.asunto}</td>
                <td>{i.tipo}</td>
                <td>{i.prioridad}</td>
                <td>{i.estado}</td>
                <td>
                  {i.estado !== 'Resuelta' && (
                    <button className="btn-chico" onClick={() => resolver(i.id)}>
                      Marcar resuelta
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Incidencias;
