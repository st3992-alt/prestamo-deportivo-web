
import { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Inventario.css';

// Imágenes del inventario
import redVoleibol from '../assets/Red_Voleibol.JPG';
import petos from '../assets/Petos.jpg';
import conos from '../assets/Conos.jpg';
import balonVoleibol from '../assets/balon-voleibol.jpg';
import balonBasquetbol from '../assets/balon-basquetbol.jpg';
import balonFutbol from '../assets/balon-futbol.jpg';
import raqueta from '../assets/Raqueta.jpg';
import pelotas from '../assets/Pelotas.jpg';
import guanteBeisbol from '../assets/Guante_Beisbol.jpg';
import bate from '../assets/Bate.jpg';
import silbato from '../assets/Silbato.jpg';
import cronometro from '../assets/Cronometro.jpg';
import ajedrez from '../assets/Ajedrez.jpg';

function Inventario() {
  const [items, setItems] = useState([]);
  const [deportes, setDeportes] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const [deporte, setDeporte] = useState('');
  const [disponibilidad, setDisponibilidad] = useState('');

  const [filtroDeporte, setFiltroDeporte] = useState('');
  const [filtroDisponibilidad, setFiltroDisponibilidad] = useState('');

  const [itemSeleccionado, setItemSeleccionado] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [canchaOActividad, setCanchaOActividad] = useState('');
  const [enviando, setEnviando] = useState(false);

  const { user } = useAuth();

  async function cargarInventario() {
    try {
      setLoading(true);
      setError('');

      const response = await apiFetch('/api/sports/items');

      setItems(Array.isArray(response) ? response : response.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function cargarDeportes() {
    try {
      const response = await apiFetch('/api/sports/items/sports');
      setDeportes(Array.isArray(response) ? response : []);
    } catch (err) {
      setError(err.message);
    }
  }

  function abrirFormulario(item) {
    setItemSeleccionado(item);
    setCantidad(1);
    setCanchaOActividad('');
    setError('');
    setMessage('');
  }

  function cerrarFormulario() {
    setItemSeleccionado(null);
    setCantidad(1);
    setCanchaOActividad('');
  }

  async function solicitarPrestamo(e) {
    e.preventDefault();

    if (!itemSeleccionado) return;

    if (
      !cantidad ||
      cantidad < 1 ||
      cantidad > itemSeleccionado.disponibles
    ) {
      setError(
        'La cantidad debe ser mayor que cero y no superar las unidades disponibles.'
      );
      return;
    }

    if (!canchaOActividad.trim()) {
      setError('Debes indicar la cancha o actividad.');
      return;
    }

    try {
      setEnviando(true);
      setError('');
      setMessage('');

      await apiFetch('/api/sports/loans', {
        method: 'POST',
        body: JSON.stringify({
          itemId: itemSeleccionado.id,
          userId: user.id,
          cantidad: Number(cantidad),
          canchaOActividad: canchaOActividad.trim(),
        }),
      });

      setMessage('¡Solicitud de préstamo registrada correctamente!');
      cerrarFormulario();
      await cargarInventario();
    } catch (err) {
      if (err.message.includes('OUT_OF_STOCK')) {
        setError('No hay unidades disponibles de este material deportivo.');
      } else {
        setError(err.message);
      }
    } finally {
      setEnviando(false);
    }
  }

  useEffect(() => {
    cargarInventario();
    cargarDeportes();
  }, []);

  // Relaciona cada material con su fotografía
  function obtenerImagen(item) {
    const nombre = (item.nombre || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    if (nombre.includes('red') && nombre.includes('voleibol')) {
      return redVoleibol;
    }

    if (nombre.includes('peto')) return petos;

    if (nombre.includes('cono')) return conos;

    if (nombre.includes('futbol')) return balonFutbol;

    if (nombre.includes('basquet') || nombre.includes('basket')) {
      return balonBasquetbol;
    }

    if (nombre.includes('voleibol') || nombre.includes('volleyball')) {
      return balonVoleibol;
    }

    if (nombre.includes('raqueta')) return raqueta;

    if (nombre.includes('pelota')) return pelotas;

    if (nombre.includes('guante')) return guanteBeisbol;

    if (nombre.includes('bate')) return bate;

    if (nombre.includes('silbato')) return silbato;

    if (nombre.includes('cronometro')) return cronometro;

    if (nombre.includes('ajedrez') || nombre.includes('tablero')) {
      return ajedrez;
    }

    return null;
  }

  const itemsFiltrados = items.filter((item) => {
    const coincideDeporte =
      !filtroDeporte || item.deporte === filtroDeporte;

    const coincideDisponibilidad =
      filtroDisponibilidad === ''
        ? true
        : filtroDisponibilidad === 'true'
          ? item.disponibles > 0
          : item.disponibles <= 0;

    return coincideDeporte && coincideDisponibilidad;
  });

  function buscarMaterial() {
    setFiltroDeporte(deporte);
    setFiltroDisponibilidad(disponibilidad);
  }

  if (loading) {
    return <p>Cargando inventario...</p>;
  }

  return (
    <section className="inventory-page">

      <header className="inventory-header">
        <h1>INVENTARIO DE MATERIAL DEPORTIVO</h1>
        <p>Consulta y solicita el material disponible</p>
      </header>

      {error && <p className="error-message">{error}</p>}
      {message && <p className="success-message">{message}</p>}

      <h2 className="inventory-section-title">
        Encuentra tu material deportivo
      </h2>

      <div className="inventory-filters">

        <div className="inventory-filter">
          <label htmlFor="filtro-deporte">
            Disciplina deportiva
          </label>

          <select
            id="filtro-deporte"
            value={deporte}
            onChange={(e) => setDeporte(e.target.value)}
          >
            <option value="">Todos</option>

            {deportes.map((nombre) => (
              <option key={nombre} value={nombre}>
                {nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="inventory-filter">
          <label htmlFor="filtro-disponibilidad">
            Disponibilidad
          </label>

          <select
            id="filtro-disponibilidad"
            value={disponibilidad}
            onChange={(e) => setDisponibilidad(e.target.value)}
          >
            <option value="">Todos</option>
            <option value="true">Disponible</option>
            <option value="false">No disponible</option>
          </select>
        </div>

        <button
          className="inventory-search-button"
          type="button"
          onClick={buscarMaterial}
        >
          Buscar material
        </button>

      </div>

      <div className="inventory-grid">

        {itemsFiltrados.map((item) => {
          const imagen = obtenerImagen(item);
          const disponible = item.disponibles > 0;
          const estado = (item.estadoFisico || 'SIN REGISTRAR').toUpperCase();

          const estadoBueno =
            estado === 'BUENO' || estado === 'NUEVO';

          return (
            <article className="inventory-card" key={item.id}>

              <div className="inventory-card-top">
                <span>{item.codigo}</span>

                <span
                  className={`stock-badge ${
                    estadoBueno ? 'available' : 'unavailable'
                  }`}
                >
                  {estado}
                </span>
              </div>

              <div className="inventory-image-container">
                {imagen ? (
                  <img src={imagen} alt={item.nombre} />
                ) : (
                  <div className="inventory-image-placeholder">
                    Material deportivo
                  </div>
                )}
              </div>

              <div className="inventory-card-info">

                <h3>{item.nombre || 'Material deportivo'}</h3>

                <p>
                  Disciplina: {item.deporte}
                </p>

                <strong className="inventory-quantity">
                  {item.disponibles}
                </strong>

                <p className="inventory-quantity-label">
                  Unidades disponibles
                </p>

              </div>

              {user?.rol === 'USER' && (
                <button
                  className="inventory-loan-button"
                  onClick={() => abrirFormulario(item)}
                  disabled={!disponible}
                >
                  Solicitar préstamo
                </button>
              )}

            </article>
          );
        })}

      </div>

      {itemsFiltrados.length === 0 && (
        <p className="inventory-empty">
          No hay artículos que coincidan con los filtros.
        </p>
      )}

      {itemSeleccionado && (
        <div className="loan-modal-overlay">

          <form className="loan-modal" onSubmit={solicitarPrestamo}>

            <h2>Solicitar préstamo</h2>

            <p>
              <strong>Material:</strong> {itemSeleccionado.nombre}
            </p>

            <p>
              <strong>Deporte:</strong> {itemSeleccionado.deporte}
            </p>

            <p>
              <strong>Unidades disponibles:</strong>{' '}
              {itemSeleccionado.disponibles}
            </p>

            <label htmlFor="cantidad">
              Cantidad solicitada
            </label>

            <input
              id="cantidad"
              type="number"
              min="1"
              max={itemSeleccionado.disponibles}
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              required
            />

            <label htmlFor="canchaOActividad">
              Cancha o actividad
            </label>

            <input
              id="canchaOActividad"
              type="text"
              value={canchaOActividad}
              onChange={(e) => setCanchaOActividad(e.target.value)}
              placeholder="Ej. Cancha 2 - Torneo"
              required
            />

            <div className="loan-modal-actions">

              <button
                type="button"
                className="cancel-button"
                onClick={cerrarFormulario}
                disabled={enviando}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="action-button"
                disabled={enviando}
              >
                {enviando ? 'Enviando...' : 'Confirmar préstamo'}
              </button>

            </div>

          </form>

        </div>
      )}

    </section>
  );
}

export default Inventario;
