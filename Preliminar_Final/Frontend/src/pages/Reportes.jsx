import { useEffect, useState } from 'react';
import { getReportes } from '../api.js';

function Reportes() {
  const [reportes, setReportes] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarReportes = async () => {
      setCargando(true);
      setError('');
      try {
        setReportes(await getReportes());
      } catch (error) {
        setError(error.message);
      } finally {
        setCargando(false);
      }
    };
    cargarReportes();
  }, []);

  if (cargando) return <p>Cargando reportes...</p>;
  if (error) return <p className="error">{error}</p>;

  const { topClientes, incidenciasPorEstado, interaccionesPorTipo, promociones } = reportes;

  return (
    <div>
      <h1>Reportes</h1>
      <div className="panel">
        <h2>Clientes mas activos</h2>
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
            {topClientes.map((cli) => (
              <tr key={cli.id}>
                <td>{cli.nombre}</td>
                <td>{cli.nivel}</td>
                <td>{cli.preferencia}</td>
                <td>{cli.visitas}</td>
                <td>{cli.gastado}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel">
        <h2>Incidencias por estado</h2>
        <table>
          <thead>
            <tr>
              <th>Estado</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {incidenciasPorEstado.map((fila) => (
              <tr key={fila.estado}>
                <td>{fila.estado}</td>
                <td>{fila.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel">
        <h2>Interacciones por tipo</h2>
        <table>
          <thead>
            <tr>
              <th>Tipo</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {interaccionesPorTipo.map((fila) => (
              <tr key={fila.tipo}>
                <td>{fila.tipo}</td>
                <td>{fila.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel">
        <h2>Promociones y su alcance</h2>
        <p>El alcance es la cantidad de clientes a los que aplica la promocion segun su segmento.</p>
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Segmento</th>
              <th>Descuento</th>
              <th>Vigencia</th>
              <th>Estado</th>
              <th>Alcance (clientes)</th>
            </tr>
          </thead>
          <tbody>
            {promociones.map((p) => (
              <tr key={p.id}>
                <td>{p.nombre}</td>
                <td>{p.segmento}</td>
                <td>{p.descuento}</td>
                <td>{p.vigencia}</td>
                <td>{p.estado}</td>
                <td>{p.alcance}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Reportes;
