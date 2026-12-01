
import { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './MisPrestamos.css';

function MisPrestamos() {
  const [loans, setLoans] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();

  async function cargarPrestamos() {
    try {
      setLoading(true);
      setError('');

      const response = await apiFetch('/api/sports/loans');

      const todosLosPrestamos = Array.isArray(response)
        ? response
        : response.loans || [];

      const prestamosUsuario = todosLosPrestamos.filter(
        (loan) => Number(loan.userId) === Number(user.id)
      );

      setLoans(prestamosUsuario);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    cargarPrestamos();
  }, []);

  function formatearHora(fecha) {
    if (!fecha) return 'No disponible';

    const fechaConvertida = new Date(fecha);

    if (Number.isNaN(fechaConvertida.getTime())) {
      return 'No disponible';
    }

    return fechaConvertida.toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  const prestamosActivos = loans.filter(
    (loan) => loan.estatus === 'ACTIVO'
  );

  const prestamosFinalizados = loans.filter(
    (loan) => loan.estatus === 'FINALIZADO'
  );

  if (loading) {
    return <p>Cargando préstamos...</p>;
  }

  return (
    <section className="loans-page">

      <header className="loans-header">
        <h1>MIS PRÉSTAMOS DEPORTIVOS</h1>
        <p>
          Consulta el estado y el historial de tus préstamos
          de material deportivo.
        </p>
      </header>

      {error && (
        <p className="loans-error">{error}</p>
      )}

      <div className="loans-summary">

        <article className="summary-card">
          <h2>PRÉSTAMOS ACTIVOS</h2>

          <strong>{prestamosActivos.length}</strong>

          <p>Actualmente en uso</p>
        </article>

        <article className="summary-card">
          <h2>FINALIZADOS</h2>

          <strong>{prestamosFinalizados.length}</strong>

          <p>Material devuelto</p>
        </article>

      </div>

      <section className="loans-history">

        <h2>Historial de mis préstamos</h2>

        <p className="loans-description">
          Consulta tus préstamos actuales y anteriores.
        </p>

        <div className="loans-table-container">

          <table className="loans-table">

            <thead>
              <tr>
                <th>Material</th>
                <th>Cantidad</th>
                <th>Hora de salida</th>
                <th>Cancha / Actividad</th>
                <th>Estatus</th>
              </tr>
            </thead>

            <tbody>
              {loans.map((loan) => (
                <tr key={loan.loanId}>

                  <td>{loan.item || 'No disponible'}</td>

                  <td>{loan.cantidad}</td>

                  <td>{formatearHora(loan.horaSalida)}</td>

                  <td>
                    {loan.canchaOActividad || 'No disponible'}
                  </td>

                  <td>
                    <span
                      className={`loan-status ${
                        loan.estatus === 'ACTIVO'
                          ? 'active'
                          : 'finished'
                      }`}
                    >
                      {loan.estatus}
                    </span>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

          {loans.length === 0 && (
            <p className="loans-empty">
              Aún no tienes préstamos registrados.
            </p>
          )}

        </div>

      </section>

    </section>
  );
}

export default MisPrestamos;
