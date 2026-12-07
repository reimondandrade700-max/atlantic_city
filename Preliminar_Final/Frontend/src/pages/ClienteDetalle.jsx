import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCliente, actualizarCliente } from '../api.js';

function ClienteDetalle() {
  const { id } = useParams();
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [preferencia, setPreferencia] = useState('');
  const [nivel, setNivel] = useState('');

  const cargarCliente = async () => {
    setCargando(true);
    setError('');
    try {
      const d = await getCliente(id);
      setDatos(d);
      setNombre(d.cliente.nombre);
      setEmail(d.cliente.email);
      setTelefono(d.cliente.telefono);
      setDireccion(d.cliente.direccion);
      setPreferencia(d.cliente.preferencia);
      setNivel(d.cliente.nivel);
    } catch (error) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCliente();
  }, [id]);

  const guardar = async (e) => {
    e.preventDefault();
    try {
      await actualizarCliente(id, { nombre, email, telefono, direccion, preferencia, nivel });
      setMostrarForm(false);
      await cargarCliente();
    } catch (error) {
      setError(error.message);
    }
  };

  if (cargando) return <p>Cargando...</p>;
  if (error && !datos) return <p className="error">{error}</p>;

  const { cliente, interacciones } = datos;

  return (
    <div>
      <p>
        <Link to="/clientes">Volver a clientes</Link>
      </p>
      <div className="cabecera-pagina">
        <h1>{cliente.nombre}</h1>
        <button onClick={() => setMostrarForm(!mostrarForm)}>Editar datos</button>
      </div>

      {mostrarForm && (
        <form className="formulario" onSubmit={guardar}>
          <input
            placeholder="Nombre completo"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            placeholder="Telefono"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
          />
          <input
            placeholder="Direccion"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
          />
          <select value={preferencia} onChange={(e) => setPreferencia(e.target.value)}>
            <option>Gaming</option>
            <option>Restaurantes</option>
            <option>Espectaculos</option>
          </select>
          <select value={nivel} onChange={(e) => setNivel(e.target.value)}>
            <option>Bronce</option>
            <option>Plata</option>
            <option>Oro</option>
          </select>
          <button type="submit">Guardar</button>
        </form>
      )}

      {error && <p className="error">{error}</p>}

      <div className="panel">
        <h2>Datos del cliente</h2>
        <ul className="lista-datos">
          <li><b>DNI:</b> {cliente.dni}</li>
          <li><b>Email:</b> {cliente.email}</li>
          <li><b>Telefono:</b> {cliente.telefono}</li>
          <li><b>Direccion:</b> {cliente.direccion || 'No registrada'}</li>
          <li><b>Preferencia:</b> {cliente.preferencia}</li>
          <li><b>Nivel:</b> {cliente.nivel}</li>
          <li><b>Visitas:</b> {cliente.visitas}</li>
          <li><b>Total gastado:</b> S/ {cliente.gastado}</li>
          <li><b>Ultima visita:</b> {cliente.ultimaVisita}</li>
          <li><b>Cliente desde:</b> {cliente.registro}</li>
        </ul>
      </div>
      <div className="panel">
        <h2>Interacciones</h2>
        {interacciones.length === 0 ? (
          <p>Sin interacciones registradas.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {interacciones.map((i) => (
                <tr key={i.id}>
                  <td>{i.fecha}</td>
                  <td>{i.tipo}</td>
                  <td>{i.detalle}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default ClienteDetalle;
