import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface LoginPageProps {
  onLogin: (username: string, idProfesor: number) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setCargando(true);

    try {
      const response = await fetch("http://localhost:3000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          usuario: username,
          clave: password
        })
      });

      if (response.ok) {
        const data = await response.json();

        onLogin(data.usuario, data.idProfesor);
        navigate('/examenes');
      } else {
        setError("Credenciales incorrectas. Revisá tu usuario y tu contraseña.");
      }
    } catch (err) {
      setError("No pudimos conectar con el servidor. Probá de nuevo en un momento.");
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="auth">
      <section className="auth__brand">
        <h1>Mesas de examen</h1>
        <p>Enterate de las mesas que te asignan y confirmá tu asistencia en un solo lugar.</p>
      </section>

      <section className="auth__panel">
        <form className="auth__form" onSubmit={handleSubmit}>
          <h2>Iniciar sesión</h2>

          {error && <div className="form-error" role="alert">{error}</div>}

          <div className="field">
            <label htmlFor="username">Usuario:</label>
            <input
              type="text"
              id="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="password">Contraseña:</label>
            <input
              type="password"
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button className="btn btn--primary" type="submit" disabled={cargando}>
            {cargando ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default LoginPage;