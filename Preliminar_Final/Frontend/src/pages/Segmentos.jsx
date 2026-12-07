import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSegmentos } from '../api.js';

function Segmentos() {
  const [clientes, setClientes] = useState([]);
  const [nivel, setNivel] = useState('Todos');
  const [preferencia, setPreferencia] = useState('Todas');
  const [visitasMin, setVisitasMin] = useState('');
  const [gastoMin, setGastoMin] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargarSegmentos = async () => {
    setCargando(true);
    setError('');
    try {
      setClientes(await getSegmentos(nivel, preferencia, visitasMin, gastoMin));
    } catch (error) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarSegmentos();
  }, [nivel, preferencia, visitasMin, gastoMin]);

  return (
    <div>
      <h1>Segmentos ({clientes.length})</h1>
      <div className="filtros">
        <label>
          Nivel
          <select value={nivel} onChange={(e) => setNivel(e.target.value)}>
            <option>Todos</option>
            <option>Oro</option>
            <option>Plata</option>
            <option>Bronce</option>
          </select>
        </label>
        <label>
          Preferencia
          <select value={preferencia} onChange={(e) => setPreferencia(e.target.value)}>
            <option>Todas</option>
            <option>Gaming</option>
            <option>Restaurantes</option>
            <option>Espectaculos</option>
          </select>
        </label>
        <label>
          Visitas minimo
          <input
            type="number"
            placeholder="0"
            value={visitasMin}
            onChange={(e) => setVisitasMin(e.target.value)}
          />
        </label>
        <label>
          Gasto minimo (S/)
          <input
            type="number"
            placeholder="0"
            value={gastoMin}
            onChange={(e) => setGastoMin(e.target.value)}
          />
        </label>
      </div>
      {cargando ? (
        <p>Cargando...</p>
      ) : error ? (
        <p className="error">{error}</p>
      ) : clientes.length === 0 ? (
        <p>No hay clientes en este segmento.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Nivel</th>
              <th>Preferencia</th>
              <th>Visitas</th>
              <th>Gastado (S/)</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((cli) => (
              <tr key={cli.id}>
                <td>
                  <Link to={'/clientes/' + cli.id}>{cli.nombre}</Link>
                </td>
                <td>{cli.nivel}</td>
                <td>{cli.preferencia}</td>
                <td>{cli.visitas}</td>
                <td>{cli.gastado}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Segmentos;
