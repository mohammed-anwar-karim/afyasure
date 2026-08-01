import { useApp } from '../../context/AppContext';
import { CONFIDENCE_DEFINITION, formatConfidence } from '../../data/metrics';

export default function Message({ message: m }) {
  const { setFeedback, escalate, toggleDrawer } = useApp();

  if (m.role === 'user') {
    return (
      <div className="msg user">
        <div className="bubble">{m.text}</div>
      </div>
    );
  }

  return (
    <div className="msg ai">
      <div className={`bubble ${m.refused ? 'refuse' : ''}`}>{m.text}</div>

      {m.matches?.length > 0 && (
        <div className="citations">
          {m.matches.map((mt) => (
            <button
              key={mt.doc.id}
              type="button"
              className="cite-chip"
              onClick={() => toggleDrawer(m.id)}
            >
              <span className="conf-dot" />
              §{mt.doc.section} {mt.doc.title}
            </button>
          ))}
        </div>
      )}

      <div className="ai-actions">
        <button
          type="button"
          className={`mini-btn ${m.feedback === 'up' ? 'on' : ''}`}
          onClick={() => setFeedback(m.id, 'up')}
        >
          👍 Helpful
        </button>
        <button
          type="button"
          className={`mini-btn ${m.feedback === 'down' ? 'on' : ''}`}
          onClick={() => setFeedback(m.id, 'down')}
        >
          👎 Not helpful
        </button>
        {!m.escalated ? (
          <button type="button" className="mini-btn escalate" onClick={() => escalate(m)}>
            ↗ Escalate to officer
          </button>
        ) : (
          <span className="mini-btn on" style={{ pointerEvents: 'none' }}>
            ✓ Escalated · {m.ticketId}
          </span>
        )}
      </div>

      <div className="meta">
        <span
          className="confidence-label"
          title={`${CONFIDENCE_DEFINITION.summary} ${CONFIDENCE_DEFINITION.formula}`}
        >
          Grounded confidence {formatConfidence(m.confidence)}
        </span>
        <span className="meta-sep">·</span>
        <span>{m.time}</span>
      </div>
    </div>
  );
}
