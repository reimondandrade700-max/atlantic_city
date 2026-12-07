import { useEffect, useState } from 'react';
import { getDashboard } from '../api.js';

function Dashboard() {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargarDashboard = async () => {
    setCargando(true);
    setError('');
    try {
      setDatos(await getDashboard());
    } catch (error) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDashboard();
  }, []);

  if (cargando) return <p>Cargando...</p>;
  if (error) return <p className="error">{error}</p>;

  const maximo = Math.max(...Object.values(datos.porNivel));

  return (
    <div>
      <h1>Dashboard</h1>
      <div className="tarjetas">
        <div className="tarjeta">
          <h3>Clientes</h3>
          <p>{datos.totalClientes}</p>
        </div>
        <div className="tarjeta">
          <h3>Promociones activas</h3>
          <p>{datos.totalPromociones}</p>
        </div>
        <div className="tarjeta">
          <h3>Incidencias abiertas</h3>
          <p>{datos.incidenciasAbiertas}</p>
        </div>
        <div className="tarjeta">
          <h3>Visitas acumuladas</h3>
          <p>{datos.visitasMes}</p>
        </div>
      </div>

      <div className="panel">
        <h2>Clientes por nivel</h2>
        {Object.entries(datos.porNivel).map(([nivel, total]) => (
          <div key={nivel} className="fila-grafico">
            <span className="etiqueta">{nivel}</span>
            <div className="barra">
              <div
                className="barra-relleno"
                style={{ width: (total / maximo) * 100 + '%' }}
              ></div>
            </div>
            <span>{total}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
