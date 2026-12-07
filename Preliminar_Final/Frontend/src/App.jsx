import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './App.css'
import Login from './pages/Login.jsx'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Clientes from './pages/Clientes.jsx'
import ClienteDetalle from './pages/ClienteDetalle.jsx'
import Segmentos from './pages/Segmentos.jsx'
import Promociones from './pages/Promociones.jsx'
import Incidencias from './pages/Incidencias.jsx'
import Reportes from './pages/Reportes.jsx'

function App() {
  const [usuario, setUsuario] = useState(localStorage.getItem('ac_usuario') || '');

  function alIniciar(nombre) {
    localStorage.setItem('ac_usuario', nombre);
    setUsuario(nombre);
  }

  function alCerrar() {
    localStorage.removeItem('ac_usuario');
    setUsuario('');
  }

  if (!usuario) {
    return <Login alIniciar={alIniciar} />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout usuario={usuario} alCerrar={alCerrar} />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/clientes/:id" element={<ClienteDetalle />} />
          <Route path="/segmentos" element={<Segmentos />} />
          <Route path="/promociones" element={<Promociones />} />
          <Route path="/incidencias" element={<Incidencias />} />
          <Route path="/reportes" element={<Reportes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
