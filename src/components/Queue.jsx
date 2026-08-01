import { useApp } from '../context/AppContext';

export default function Queue() {
  const { queue, resolveTicket } = useApp();

  if (queue.length === 0) {
    return (
      <div className="content-pad">
        <div className="no-ticket">
          No escalations yet. Tickets created from the Chat tab will appear here.
        </div>
      </div>
    );
  }

  return (
    <div className="content-pad">
      {[...queue].reverse().map((t) => (
        <div key={t.id} className="ticket">
          <div className="ticket-head">
            <span className="tid">{t.id}</span>
            <span
              className={`status-pill ${t.status === 'Open' ? 'status-open' : 'status-resolved'}`}
            >
              {t.status}
            </span>
          </div>
          <div className="ticket-q">&ldquo;{t.question}&rdquo;</div>
          <div className="ticket-meta">
            From {t.name} ({t.role}) · {t.scheme} · confidence{' '}
            {(t.confidence * 100).toFixed(0)}% · {t.time}
          </div>
          {t.status === 'Open' && (
            <button type="button" className="resolve-btn" onClick={() => resolveTicket(t.id)}>
              Mark resolved
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
