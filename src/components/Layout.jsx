
import { NavLink, Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const esAdministrador = user?.rol === 'ADMIN';

  const pestañaActual = location.state?.adminTab || 'inventario';

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h2 className="sidebar-title">PRÉSTAMO DEPORTIVO</h2>

        <nav className="sidebar-nav">
          {esAdministrador ? (
            <>
              <Link
                to="/admin"
                state={{ adminTab: 'inventario' }}
                className={pestañaActual === 'inventario' ? 'active' : ''}
              >
                Inventario de material deportivo
              </Link>

              <Link
                to="/admin"
                state={{ adminTab: 'prestamos' }}
                className={pestañaActual === 'prestamos' ? 'active' : ''}
              >
                Préstamos activos
              </Link>

              <Link
                to="/admin"
                state={{ adminTab: 'devoluciones' }}
                className={pestañaActual === 'devoluciones' ? 'active' : ''}
              >
                Recepción de material
              </Link>

              <Link
                to="/admin"
                state={{ adminTab: 'usuarios' }}
                className={pestañaActual === 'usuarios' ? 'active' : ''}
              >
                Gestión de usuarios
              </Link>
            </>
          ) : (
            <>
              <NavLink to="/inventario">Inventario</NavLink>
              <NavLink to="/mis-prestamos">Mis préstamos</NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-bottom">
          <button onClick={handleLogout}>Cerrar sesión</button>
        </div>
      </aside>

      <main className="page-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
