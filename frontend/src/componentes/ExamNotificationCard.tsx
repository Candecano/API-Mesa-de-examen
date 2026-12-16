import React, { useState } from 'react';

interface ExamNotification {
  id: string;
  materia: string;
  fecha: string;
  hora: string;
  modalidad: string;
}

interface ExamNotificationCardProps {
  notification: ExamNotification;
  onConfirm: (id: number) => void | Promise<void>;
  onReject: (id: number) => void | Promise<void>;
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// Recibe "AAAA-MM-DD" y lo separa para dibujar la etiqueta tipo calendario
function partesDeFecha(fecha: string) {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  if (!anio || !mes || !dia) return { dia: '--', mes: '', anio: '' };
  return { dia: String(dia), mes: MESES[mes - 1] ?? '', anio: String(anio) };
}

const ExamNotificationCard: React.FC<ExamNotificationCardProps> = ({
  notification,
  onConfirm,
  onReject
}) => {
  const [confirmandoRechazo, setConfirmandoRechazo] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const id = Number(notification.id);
  const { dia, mes, anio } = partesDeFecha(notification.fecha);

  const ejecutar = async (accion: (id: number) => void | Promise<void>) => {
    setEnviando(true);
    try {
      await accion(id);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <article className="mesa">
      <div className="mesa__date" aria-hidden="true">
        <div className="mesa__mes">{mes}</div>
        <div className="mesa__dia">{dia}</div>
        <div className="mesa__anio">{anio}</div>
      </div>

      <div className="mesa__info">
        <h3>{notification.materia}</h3>
        <div className="chips">
          <span className="chip"><strong>Fecha:</strong> {notification.fecha}</span>
          <span className="chip"><strong>Hora:</strong> {notification.hora}</span>
          <span className="chip"><strong>Modalidad:</strong> {notification.modalidad}</span>
        </div>
      </div>

      <div className="mesa__actions">
        {confirmandoRechazo ? (
          <>
            <p className="mesa__ask">¿Seguro que querés rechazar esta mesa?</p>
            <button
              className="btn btn--danger"
              disabled={enviando}
              onClick={() => ejecutar(onReject)}
            >
              Sí, rechazar
            </button>
            <button
              className="btn btn--outline"
              disabled={enviando}
              onClick={() => setConfirmandoRechazo(false)}
            >
              Cancelar
            </button>
          </>
        ) : (
          <>
            <button
              className="btn btn--ok"
              disabled={enviando}
              onClick={() => ejecutar(onConfirm)}
            >
              Confirmar
            </button>
            <button
              className="btn btn--outline-danger"
              disabled={enviando}
              onClick={() => setConfirmandoRechazo(true)}
            >
              Rechazar
            </button>
          </>
        )}
      </div>
    </article>
  );
};

export default ExamNotificationCard;
