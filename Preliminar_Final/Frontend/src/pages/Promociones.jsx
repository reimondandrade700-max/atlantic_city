import { useEffect, useState } from 'react';
import { getPromociones, crearPromocion } from '../api.js';

function Promociones() {
  const [promos, setPromos] = useState([]);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [segmento, setSegmento] = useState('Todos');
  const [descuento, setDescuento] = useState('');
  const [vigencia, setVigencia] = useState('');

  const cargarPromociones = async () => {
    setCargando(true);
    setError('');
    try {
      setPromos(await getPromociones());
    } catch (error) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPromociones();
  }, []);

  const guardar = async (e) => {
    e.preventDefault();
    try {
      await crearPromocion({ nombre, descripcion, segmento, descuento, vigencia });
      setNombre('');
      setDescripcion('');
      setSegmento('Todos');
      setDescuento('');
      setVigencia('');
      setMostrarForm(false);
      await cargarPromociones();
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div>
      <div className="cabecera-pagina">
        <h1>Promociones ({promos.length})</h1>
        <button onClick={() => setMostrarForm(!mostrarForm)}>Nueva promocion</button>
      </div>

      {mostrarForm && (
        <form className="formulario" onSubmit={guardar}>
          <input
            placeholder="Nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
          <input
            placeholder="Descripcion"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
          />
          <select value={segmento} onChange={(e) => setSegmento(e.target.value)}>
            <option>Todos</option>
            <option>Oro</option>
            <option>Plata</option>
            <option>Bronce</option>
            <option>Gaming</option>
            <option>Restaurantes</option>
            <option>Espectaculos</option>
          </select>
          <input
            placeholder="Descuento (ej. 20%)"
            value={descuento}
            onChange={(e) => setDescuento(e.target.value)}
            required
          />
          <input
            type="date"
            value={vigencia}
            onChange={(e) => setVigencia(e.target.value)}
            required
          />
          <button type="submit">Guardar</button>
        </form>
      )}

      {cargando ? (
        <p>Cargando promociones...</p>
      ) : error ? (
        <p className="error">{error}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Descripcion</th>
              <th>Segmento</th>
              <th>Descuento</th>
              <th>Vigencia</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {promos.map((p) => (
              <tr key={p.id}>
                <td>{p.nombre}</td>
                <td>{p.descripcion}</td>
                <td>{p.segmento}</td>
                <td>{p.descuento}</td>
                <td>{p.vigencia}</td>
                <td>{p.estado}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Promociones;
