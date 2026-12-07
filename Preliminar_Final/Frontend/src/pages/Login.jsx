import { useState } from 'react';
import { iniciarSesion } from '../api.js';

function Login({ alIniciar }) {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await iniciarSesion(usuario, password);
      alIniciar(data.nombre);
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div className="pantalla-login">
      <form className="caja-login" onSubmit={enviar}>
        <h1>CRM Atlantic City</h1>
        <p>Sistema de gestion de clientes</p>
        <input
          placeholder="Usuario"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
        />
        <input
          type="password"
          placeholder="Contrasena"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="error">{error}</p>}
        <button type="submit">Iniciar sesion</button>
      </form>
    </div>
  );
}

export default Login;
