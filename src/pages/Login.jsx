
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    // Validar campos vacíos
    if (!email.trim() || !password.trim()) {
      setError('Completa todos los campos.');
      return;
    }

    // Validar longitud de contraseña
    if (password.length < 8) {
      setError('La contraseña tiene que tener minimo 8 digitos.');
      return;
    }

    // Iniciar sesión solamente si pasa las validaciones
    try {
      setLoading(true);

      const loggedUser = await login({
        email: email.trim(),
        password,
      });

      navigate(
        loggedUser.rol === 'ADMIN' ? '/admin' : '/inventario'
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Inicio de sesión</h1>
        <p>Ingresa tus datos para continuar.</p>

        {error && <p className="error-message">{error}</p>}

        <Input
          label="Correo electrónico"
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Ingresa tu correo electrónico"
        />

        <Input
          label="Contraseña"
          name="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Ingresa tu contraseña"
        />

        <Button type="submit" disabled={loading}>
          {loading ? 'Ingresando...' : 'Iniciar sesión'}
        </Button>

        <p className="auth-link">
          ¿No tienes una cuenta? <Link to="/registro">Regístrate</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
