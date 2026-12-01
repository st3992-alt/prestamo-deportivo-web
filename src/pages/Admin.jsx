
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Admin.css';

function Admin() {
  const { user } = useAuth();
  const location = useLocation();

  const [users, setUsers] = useState([]);
  const [busquedaUsuario, setBusquedaUsuario] = useState('');
  const [busquedaInventario, setBusquedaInventario] = useState('');
  const [busquedaPrestamos, setBusquedaPrestamos] = useState('');
  const [busquedaRecepcion, setBusquedaRecepcion] = useState('');

  const [loans, setLoans] = useState([]);
  const [items, setItems] = useState([]);
  const [deportes, setDeportes] = useState([]);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [enviando, setEnviando] = useState(false);

  const [activeTab, setActiveTab] = useState('inventario');

  const [itemEditando, setItemEditando] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const [codigo, setCodigo] = useState('');
  const [nombre, setNombre] = useState('');
  const [deporte, setDeporte] = useState('');
  const [estadoFisico, setEstadoFisico] = useState('NUEVO');
  const [cantidadTotal, setCantidadTotal] = useState(1);

  const [devoluciones, setDevoluciones] = useState({});

  // CAMBIAR SECCIÓN DESDE LA BARRA LATERAL
  useEffect(() => {
    const pestaña = location.state?.adminTab;

    if (
      ['inventario', 'prestamos', 'devoluciones', 'usuarios'].includes(pestaña)
    ) {
      setActiveTab(pestaña);
      setError('');
      setMessage('');
    }
  }, [location.state]);

  // CARGAR INFORMACIÓN
  async function cargarDatos() {
    try {
      setLoading(true);
      setError('');

      const [
        usersResponse,
        loansResponse,
        itemsResponse,
        sportsResponse,
      ] = await Promise.all([
        apiFetch('/api/users'),
        apiFetch('/api/sports/loans'),
        apiFetch('/api/sports/items'),
        apiFetch('/api/sports/items/sports'),
      ]);

      setUsers(
        Array.isArray(usersResponse)
          ? usersResponse
          : usersResponse.users || []
      );

      setLoans(
        Array.isArray(loansResponse)
          ? loansResponse
          : loansResponse.loans || []
      );

      setItems(
        Array.isArray(itemsResponse)
          ? itemsResponse
          : itemsResponse.items || []
      );

      setDeportes(
        Array.isArray(sportsResponse) ? sportsResponse : []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // LIMPIAR FORMULARIO
  function limpiarFormulario() {
    setItemEditando(null);
    setCodigo('');
    setNombre('');
    setDeporte('');
    setEstadoFisico('NUEVO');
    setCantidadTotal(1);
    setMostrarFormulario(false);
  }

  // EDITAR MATERIAL
  function editarItem(item) {
    setItemEditando(item);
    setCodigo(item.codigo);
    setNombre(item.nombre);
    setDeporte(item.deporte);
    setEstadoFisico(item.estadoFisico);
    setCantidadTotal(item.cantidadTotal);
    setMostrarFormulario(true);
    setError('');
    setMessage('');

    document.getElementById('formulario-articulo')?.scrollIntoView({
      behavior: 'smooth',
    });
  }

  // REGISTRAR O ACTUALIZAR MATERIAL
  async function guardarItem(e) {
    e.preventDefault();

    try {
      setEnviando(true);
      setError('');
      setMessage('');

      if (itemEditando) {
        await apiFetch(`/api/sports/items/${itemEditando.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            estadoFisico,
            cantidadTotal: Number(cantidadTotal),
          }),
        });

        setMessage('Material actualizado correctamente.');
      } else {
        await apiFetch('/api/sports/items', {
          method: 'POST',
          body: JSON.stringify({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            deporte,
            estadoFisico: estadoFisico.trim(),
            cantidadTotal: Number(cantidadTotal),
          }),
        });

        setMessage('Material registrado correctamente.');
      }

      limpiarFormulario();
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  // RECIBIR MATERIAL
  async function recibirMaterial(loan) {
    const datos = devoluciones[loan.loanId] || {
      estadoDevolucion: 'BUENO',
      notas: '',
    };

    if (!window.confirm(`¿Confirmas recibir ${loan.item}?`)) return;

    try {
      setEnviando(true);
      setError('');
      setMessage('');

      await apiFetch(`/api/sports/loans/${loan.loanId}/return`, {
        method: 'PATCH',
        body: JSON.stringify({
          estadoDevolucion: datos.estadoDevolucion,
          notas: datos.notas.trim(),
        }),
      });

      setMessage('Devolución registrada correctamente.');
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  // CAMBIAR ROL DEL USUARIO
  async function cambiarRol(persona, nuevoRol) {
    try {
      setError('');
      setMessage('');

      await apiFetch(`/api/users/${persona.id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ rol: nuevoRol }),
      });

      setMessage(
        `El rol de ${persona.nombre} se actualizó correctamente.`
      );

      await cargarDatos();
    } catch (err) {
      setError(err.message);
      await cargarDatos();
    }
  }

  // ACTIVAR O DESACTIVAR USUARIO
  async function cambiarEstadoUsuario(persona) {
    const nuevoEstado = !persona.activo;

    try {
      setError('');
      setMessage('');

      await apiFetch(`/api/users/${persona.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ activo: nuevoEstado }),
      });

      setMessage(
        `El estado de ${persona.nombre} se actualizó correctamente.`
      );

      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  }

  // ACTUALIZAR DATOS DE DEVOLUCIÓN
  function actualizarDevolucion(loanId, campo, valor) {
    setDevoluciones((prev) => ({
      ...prev,
      [loanId]: {
        estadoDevolucion: 'BUENO',
        notas: '',
        ...prev[loanId],
        [campo]: valor,
      },
    }));
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  if (loading) {
    return <p>Cargando panel de administración...</p>;
  }

  const prestamosActivos = loans.filter(
    (loan) => loan.estatus === 'ACTIVO'
  );

  const solicitudesPendientes = loans.filter((loan) => {
    const estatus = String(loan.estatus || '').toUpperCase();

    return (
      estatus === 'PENDIENTE' ||
      estatus === 'PENDIENTE_APROBACION' ||
      estatus === 'SOLICITADO'
    );
  });

  const devolucionesPendientes = prestamosActivos;

  // BUSCADOR DE INVENTARIO
  const inventarioFiltrado = items.filter((item) => {
    const busqueda = busquedaInventario.toLowerCase().trim();

    return (
      String(item.nombre || '').toLowerCase().includes(busqueda) ||
      String(item.codigo || '').toLowerCase().includes(busqueda) ||
      String(item.deporte || '').toLowerCase().includes(busqueda)
    );
  });

  // BUSCADOR DE PRÉSTAMOS ACTIVOS
  const prestamosFiltrados = prestamosActivos.filter((loan) => {
    const busqueda = busquedaPrestamos.toLowerCase().trim();

    return (
      String(loan.item || '').toLowerCase().includes(busqueda) ||
      String(loan.usuario || '').toLowerCase().includes(busqueda) ||
      String(loan.matricula || '').toLowerCase().includes(busqueda) ||
      String(loan.codigo || '').toLowerCase().includes(busqueda) ||
      String(loan.canchaOActividad || '').toLowerCase().includes(busqueda)
    );
  });

  // BUSCADOR DE RECEPCIÓN DE MATERIAL
  const recepcionesFiltradas = devolucionesPendientes.filter((loan) => {
    const busqueda = busquedaRecepcion.toLowerCase().trim();

    return (
      String(loan.item || '').toLowerCase().includes(busqueda) ||
      String(loan.usuario || '').toLowerCase().includes(busqueda) ||
      String(loan.matricula || '').toLowerCase().includes(busqueda) ||
      String(loan.codigo || '').toLowerCase().includes(busqueda) ||
      String(loan.canchaOActividad || '').toLowerCase().includes(busqueda)
    );
  });

  // BUSCADOR DE USUARIOS
  const usuariosFiltrados = users.filter((persona) => {
    const busqueda = busquedaUsuario.toLowerCase().trim();

    return (
      String(persona.nombre || '').toLowerCase().includes(busqueda) ||
      String(persona.matricula || '').toLowerCase().includes(busqueda)
    );
  });

  return (
    <main className="admin-page">
      <header className="admin-header" id="inicio">
        <h1>PANEL DE ADMINISTRACIÓN</h1>
        <p>Administra materiales, préstamos y usuarios del sistema.</p>
      </header>

      {error && <p className="error-message">{error}</p>}
      {message && <p className="success-message">{message}</p>}

      {/* INDICADORES */}
      <section className="admin-summary-grid">
        <article className="admin-summary-card">
          <h2>{items.length}</h2>
          <p>Total de artículos</p>
        </article>

        <article className="admin-summary-card">
          <h2>{prestamosActivos.length}</h2>
          <p>Préstamos activos</p>
        </article>

        <article className="admin-summary-card">
          <h2>{solicitudesPendientes.length}</h2>
          <p>Solicitudes pendientes</p>
        </article>

        <article className="admin-summary-card">
          <h2>{devolucionesPendientes.length}</h2>
          <p>Devoluciones pendientes</p>
        </article>
      </section>

      {/* INVENTARIO DE MATERIAL DEPORTIVO */}
      {activeTab === 'inventario' && (
        <section className="admin-section" id="inventario">
          <div className="admin-section-header">
            <h2>Inventario de material deportivo</h2>

            <button
              type="button"
              className="new-item-button"
              onClick={() => {
                limpiarFormulario();
                setMostrarFormulario(true);
                document.getElementById('formulario-articulo')?.scrollIntoView({
                  behavior: 'smooth',
                });
              }}
            >
              + Nuevo artículo
            </button>
          </div>

          {mostrarFormulario && (
            <form
              id="formulario-articulo"
              className="admin-form"
              onSubmit={guardarItem}
            >
              <h2>
                {itemEditando ? 'Editar material' : 'Registrar material'}
              </h2>

              {!itemEditando && (
                <>
                  <label htmlFor="codigo">Código</label>
                  <input
                    id="codigo"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    placeholder="Ej. DEP-15"
                    required
                  />

                  <label htmlFor="nombre">Nombre del material</label>
                  <input
                    id="nombre"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Nombre del material"
                    required
                  />

                  <label htmlFor="deporte">Deporte</label>
                  <select
                    id="deporte"
                    value={deporte}
                    onChange={(e) => setDeporte(e.target.value)}
                    required
                  >
                    <option value="">Selecciona un deporte</option>
                    {deportes.map((nombreDeporte) => (
                      <option key={nombreDeporte} value={nombreDeporte}>
                        {nombreDeporte}
                      </option>
                    ))}
                  </select>
                </>
              )}

              <label htmlFor="estadoFisico">Estado físico</label>
              <select
                id="estadoFisico"
                value={estadoFisico}
                onChange={(e) => setEstadoFisico(e.target.value)}
                required
              >
                <option value="NUEVO">NUEVO</option>
                <option value="BUENO">BUENO</option>
                <option value="REGULAR">REGULAR</option>
                <option value="DANADO">DAÑADO</option>
              </select>

              <label htmlFor="cantidadTotal">Cantidad total</label>
              <input
                id="cantidadTotal"
                type="number"
                min="1"
                value={cantidadTotal}
                onChange={(e) => setCantidadTotal(e.target.value)}
                required
              />

              <div className="loan-modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={limpiarFormulario}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="action-button"
                  disabled={enviando}
                >
                  {enviando
                    ? 'Guardando...'
                    : itemEditando
                      ? 'Actualizar material'
                      : 'Registrar material'}
                </button>
              </div>
            </form>
          )}

          <div className="admin-search">
            <input
              type="text"
              value={busquedaInventario}
              onChange={(e) => setBusquedaInventario(e.target.value)}
              placeholder="Buscar material por nombre, código o deporte..."
            />
          </div>

          <div className="admin-items-grid">
            {inventarioFiltrado.map((item) => (
              <article className="admin-item-card" key={item.id}>
                <h3>{item.nombre}</h3>
                <p><strong>Código:</strong> {item.codigo}</p>
                <p><strong>Deporte:</strong> {item.deporte}</p>
                <p><strong>Estado físico:</strong> {item.estadoFisico}</p>
                <p><strong>Cantidad total:</strong> {item.cantidadTotal}</p>
                <p><strong>Disponibles:</strong> {item.disponibles}</p>

                <button
                  type="button"
                  className="action-button"
                  onClick={() => editarItem(item)}
                >
                  Editar material
                </button>
              </article>
            ))}
          </div>

          {inventarioFiltrado.length === 0 && (
            <p>No se encontraron materiales.</p>
          )}
        </section>
      )}

      {/* PRÉSTAMOS ACTIVOS */}
      {activeTab === 'prestamos' && (
        <section className="admin-section" id="prestamos">
          <h2>Préstamos activos</h2>

          <div className="admin-search">
            <input
              type="text"
              value={busquedaPrestamos}
              onChange={(e) => setBusquedaPrestamos(e.target.value)}
              placeholder="Buscar por material, usuario, matrícula o cancha..."
            />
          </div>

          <div className="admin-table-container">
            <table>
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Usuario</th>
                  <th>Matrícula</th>
                  <th>Código</th>
                  <th>Cantidad</th>
                  <th>Cancha / Actividad</th>
                </tr>
              </thead>

              <tbody>
                {prestamosFiltrados.map((loan) => (
                  <tr key={loan.loanId}>
                    <td>{loan.item}</td>
                    <td>{loan.usuario}</td>
                    <td>{loan.matricula}</td>
                    <td>{loan.codigo}</td>
                    <td>{loan.cantidad}</td>
                    <td>{loan.canchaOActividad}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {prestamosFiltrados.length === 0 && (
            <p>No se encontraron préstamos activos.</p>
          )}
        </section>
      )}

      {/* RECEPCIÓN DE MATERIAL */}
      {activeTab === 'devoluciones' && (
        <section className="admin-section" id="devoluciones">
          <h2>Recepción de material</h2>
          <p>Registra la devolución de los préstamos activos.</p>

          <div className="admin-search">
            <input
              type="text"
              value={busquedaRecepcion}
              onChange={(e) => setBusquedaRecepcion(e.target.value)}
              placeholder="Buscar por material, usuario, matrícula o cancha..."
            />
          </div>

          <div className="admin-loans-grid">
            {recepcionesFiltradas.map((loan) => {
              const datos = devoluciones[loan.loanId] || {
                estadoDevolucion: 'BUENO',
                notas: '',
              };

              return (
                <article className="admin-loan-card" key={loan.loanId}>
                  <h3>{loan.item}</h3>
                  <p><strong>Usuario:</strong> {loan.usuario}</p>
                  <p><strong>Matrícula:</strong> {loan.matricula}</p>
                  <p><strong>Código:</strong> {loan.codigo}</p>
                  <p><strong>Cantidad:</strong> {loan.cantidad}</p>
                  <p>
                    <strong>Cancha o actividad:</strong>{' '}
                    {loan.canchaOActividad}
                  </p>

                  <label htmlFor={`estado-${loan.loanId}`}>
                    Estado de devolución
                  </label>

                  <select
                    id={`estado-${loan.loanId}`}
                    value={datos.estadoDevolucion}
                    onChange={(e) =>
                      actualizarDevolucion(
                        loan.loanId,
                        'estadoDevolucion',
                        e.target.value
                      )
                    }
                  >
                    <option value="BUENO">BUENO</option>
                    <option value="DANADO">DAÑADO</option>
                  </select>

                  <label htmlFor={`notas-${loan.loanId}`}>
                    Notas de devolución
                  </label>

                  <textarea
                    id={`notas-${loan.loanId}`}
                    value={datos.notas}
                    onChange={(e) =>
                      actualizarDevolucion(
                        loan.loanId,
                        'notas',
                        e.target.value
                      )
                    }
                    placeholder="Observaciones del material..."
                  />

                  <button
                    type="button"
                    className="action-button"
                    onClick={() => recibirMaterial(loan)}
                    disabled={enviando}
                  >
                    Recibir material
                  </button>
                </article>
              );
            })}
          </div>

          {recepcionesFiltradas.length === 0 && (
            <p>No se encontraron materiales pendientes de recepción.</p>
          )}
        </section>
      )}

      {/* GESTIÓN DE USUARIOS */}
      {activeTab === 'usuarios' && (
        <section className="admin-section" id="usuarios">
          <h2>Gestión de usuarios</h2>

          <div className="admin-search">
            <label htmlFor="buscarUsuario">
              Buscar por nombre o matrícula
            </label>

            <input
              id="buscarUsuario"
              type="text"
              value={busquedaUsuario}
              onChange={(e) => setBusquedaUsuario(e.target.value)}
              placeholder="Escribe un nombre o matrícula"
            />
          </div>

          <div className="admin-table-container">
            <table>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Matrícula</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {usuariosFiltrados.map((persona) => {
                  const esUsuarioActual =
                    Number(persona.id) === Number(user.id);

                  return (
                    <tr key={persona.id}>
                      <td>{persona.nombre}</td>
                      <td>{persona.matricula}</td>
                      <td>{persona.email}</td>

                      <td>
                        <select
                          value={persona.rol}
                          disabled={esUsuarioActual}
                          onChange={(e) =>
                            cambiarRol(persona, e.target.value)
                          }
                        >
                          <option value="USER">USER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>

                      <td>{persona.activo ? 'Activo' : 'Inactivo'}</td>

                      <td>
                        <button
                          type="button"
                          className="action-button"
                          disabled={esUsuarioActual}
                          onClick={() => cambiarEstadoUsuario(persona)}
                        >
                          {persona.activo ? 'Desactivar' : 'Activar'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {usuariosFiltrados.length === 0 && (
            <p>No se encontraron usuarios.</p>
          )}
        </section>
      )}
    </main>
  );
}

export default Admin;
