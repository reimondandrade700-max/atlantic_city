import { NavLink, Outlet } from 'react-router-dom';

function Layout({ usuario, alCerrar }) {
  return (
    <div className="layout">
      <aside className="sidebar">
        <h2>CRM Atlantic City</h2>
        <nav>
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'activo' : '')}>Dashboard</NavLink>
          <NavLink to="/clientes" className={({ isActive }) => (isActive ? 'activo' : '')}>Clientes</NavLink>
          <NavLink to="/segmentos" className={({ isActive }) => (isActive ? 'activo' : '')}>Segmentos</NavLink>
          <NavLink to="/promociones" className={({ isActive }) => (isActive ? 'activo' : '')}>Promociones</NavLink>
          <NavLink to="/incidencias" className={({ isActive }) => (isActive ? 'activo' : '')}>Incidencias</NavLink>
          <NavLink to="/reportes" className={({ isActive }) => (isActive ? 'activo' : '')}>Reportes</NavLink>
        </nav>
        <div className="pie-sidebar">
          <p>{usuario}</p>
          <button onClick={alCerrar}>Salir</button>
        </div>
      </aside>
      <main className="contenido">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
