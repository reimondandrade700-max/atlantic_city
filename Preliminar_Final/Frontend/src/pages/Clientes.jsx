import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getClientes, crearCliente } from '../api.js';

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [nombre, setNombre] = useState('');
  const [dni, setDni] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [preferencia, setPreferencia] = useState('Espectaculos');
  const [nivel, setNivel] = useState('Bronce');

  const cargarClientes = async () => {
    setCargando(true);
    setError('');
    try {
      setClientes(await getClientes(busqueda));
    } catch (error) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarClientes();
  }, [busqueda]);

  const guardar = async (e) => {
    e.preventDefault();
    try {
      await crearCliente({ nombre, dni, email, telefono, direccion, preferencia, nivel });
      setNombre('');
      setDni('');
      setEmail('');
      setTelefono('');
      setDireccion('');
      setPreferencia('Espectaculos');
      setNivel('Bronce');
      setMostrarForm(false);
      await cargarClientes();
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div>
      <div className="cabecera-pagina">
        <h1>Clientes ({clientes.length})</h1>
        <button onClick={() => setMostrarForm(!mostrarForm)}>Nuevo cliente</button>
        <input
          className="buscador"
          placeholder="Buscar por nombre o DNI"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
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
            placeholder="DNI (8 digitos)"
            value={dni}
            onChange={(e) => setDni(e.target.value)}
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

      {cargando ? (
        <p>Cargando clientes...</p>
      ) : error ? (
        <p className="error">{error}</p>
      ) : clientes.length === 0 ? (
        <p>No hay clientes registrados.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>DNI</th>
              <th>Email</th>
              <th>Nivel</th>
              <th>Preferencia</th>
              <th>Visitas</th>
              <th>Gastado (S/)</th>
              <th>Ultima visita</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((cli) => (
              <tr key={cli.id}>
                <td>
                  <Link to={'/clientes/' + cli.id}>{cli.nombre}</Link>
                </td>
                <td>{cli.dni}</td>
                <td>{cli.email}</td>
                <td>{cli.nivel}</td>
                <td>{cli.preferencia}</td>
                <td>{cli.visitas}</td>
                <td>{cli.gastado}</td>
                <td>{cli.ultimaVisita}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Clientes;
