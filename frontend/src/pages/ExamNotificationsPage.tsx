import React, { useState, useEffect, useCallback, useRef } from 'react';
import ExamNotificationCard from '../componentes/ExamNotificationCard';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/AuthContext';
import { obtenerMesas, confirmarMesa, rechazarMesa, Mesa } from '../api/mesas';

type Aviso = { texto: string; tipo: 'ok' | 'error' };

const ExamNotificationsPage: React.FC = () => {
  const [notificaciones, setNotificaciones] = useState<Mesa[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { logout, username, idProfesor } = useAuth();
  const navigate = useNavigate();

  const mostrarAviso = (texto: string, tipo: Aviso['tipo'] = 'ok') => {
    clearTimeout(temporizador.current);
    setAviso({ texto, tipo });
    temporizador.current = setTimeout(() => setAviso(null), 4000);
  };

  useEffect(() => () => clearTimeout(temporizador.current), []);

  const cargarMesas = useCallback(async () => {
    if (!idProfesor) return;
    setCargando(true);
    setErrorCarga(false);
    try {
      const mesas = await obtenerMesas(idProfesor);
      setNotificaciones(mesas);
    } catch (error) {
      console.error("Error al obtener mesas", error);
      setErrorCarga(true);
    } finally {
      setCargando(false);
    }
  }, [idProfesor]);

  useEffect(() => {
    cargarMesas();
  }, [cargarMesas]);

  const handleConfirm = async (id: number) => {
    try {
      if (!idProfesor) throw new Error("No hay profesor autenticado");
      await confirmarMesa(id, idProfesor);
      setNotificaciones(prev => prev.filter(n => n.idMesa !== id));
      mostrarAviso("Asistencia registrada correctamente");
    } catch {
      mostrarAviso("No pudimos registrar la asistencia. Probá de nuevo.", 'error');
    }
  };

  const handleReject = async (id: number) => {
    try {
      if (!idProfesor) throw new Error("No hay profesor autenticado");
      await rechazarMesa(id, idProfesor);
      setNotificaciones(prev => prev.filter(n => n.idMesa !== id));
      mostrarAviso("Inasistencia registrada correctamente");
    } catch {
      mostrarAviso("No pudimos registrar la inasistencia. Probá de nuevo.", 'error');
    }
  };

  const handleLogoutClick = () => {
    const confirmar = window.confirm('¿Seguro que querés cerrar sesión?');
    if (confirmar) {
      logout();
      navigate('/');
    }
  };

  // Antes mostraba un alert sin hacer nada. Ahora informa el estado real del permiso.
  // La suscripción push en sí se registra en App.tsx al iniciar sesión.
  const handleSuscripcion = async () => {
    if (!('Notification' in window)) {
      mostrarAviso('Este navegador no admite notificaciones.', 'error');
      return;
    }
    if (Notification.permission === 'granted') {
      mostrarAviso('Las notificaciones ya están activas en este navegador.');
      return;
    }
    if (Notification.permission === 'denied') {
      mostrarAviso('Las notificaciones están bloqueadas. Habilitalas desde la configuración del navegador.', 'error');
      return;
    }
    const permiso = await Notification.requestPermission();
    if (permiso === 'granted') {
      mostrarAviso('Notificaciones activadas.');
    } else {
      mostrarAviso('No se activaron las notificaciones.', 'error');
    }
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar__inner">
          <span>👋 Hola, {username}</span>
          <button className="btn btn--light" onClick={handleLogoutClick}>Cerrar sesión</button>
        </div>
      </header>

      <main className="content">
        <div className="content__head">
          <div>
            <h2>Notificaciones de Mesas de Examen</h2>
            <p className="content__sub">Confirmá o rechazá las mesas que te asignaron.</p>
          </div>
          <button className="btn btn--outline" onClick={handleSuscripcion}>
            Suscribirse a Notificaciones
          </button>
        </div>

        {cargando ? (
          <div className="estado" role="status">Cargando tus mesas…</div>
        ) : errorCarga ? (
          <div className="estado" role="alert">
            <strong>No pudimos cargar tus mesas</strong>
            Revisá tu conexión e intentá de nuevo.
            <div><button className="btn btn--primary" onClick={cargarMesas}>Reintentar</button></div>
          </div>
        ) : notificaciones.length === 0 ? (
          <div className="estado">
            <strong>No hay mesas asignadas</strong>
            Cuando te asignen una, te llega un aviso y la vas a ver acá.
          </div>
        ) : (
          notificaciones.map(n => (
            <ExamNotificationCard
              key={n.idMesa}
              notification={{
                id: n.idMesa.toString(),
                materia: n.Materia,
                fecha: new Date(n.fecha).toISOString().split("T")[0],
                hora: new Date(n.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                modalidad: n.Modalidad
              }}
              onConfirm={() => handleConfirm(n.idMesa)}
              onReject={() => handleReject(n.idMesa)}
            />
          ))
        )}
      </main>

      {aviso && <div className={`toast toast--${aviso.tipo}`} role="status">{aviso.texto}</div>}
    </>
  );
};

export default ExamNotificationsPage;
