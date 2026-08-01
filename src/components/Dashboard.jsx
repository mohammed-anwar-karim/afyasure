import { useApp } from '../context/AppContext';
import {
  CONFIDENCE_DEFINITION,
  DASHBOARD_METRICS,
  confidenceBand,
  formatConfidence,
} from '../data/metrics';

export default function Dashboard() {
  const { messages } = useApp();

  const aiMsgs = messages.filter((m) => m.role === 'ai');
  const total = aiMsgs.length;
  const avgConf = total
    ? (aiMsgs.reduce((s, m) => s + m.confidence, 0) / total * 100).toFixed(0)
    : '—';
  const escalatedCount = aiMsgs.filter((m) => m.escalated).length;
  const containment = total ? (((total - escalatedCount) / total) * 100).toFixed(0) : '—';
  const rated = aiMsgs.filter((m) => m.feedback);
  const satisfaction = rated.length
    ? ((rated.filter((m) => m.feedback === 'up').length / rated.length) * 100).toFixed(0)
    : '—';

  const metricValues = {
    questions: total,
    avgConfidence: avgConf,
    containment,
    satisfaction,
  };

  const metricSuffix = (metricId) => {
    if (metricId === 'questions') return '';
    if (metricId === 'avgConfidence') return total ? '%' : '';
    if (metricId === 'containment') return total ? '%' : '';
    if (metricId === 'satisfaction') return rated.length ? '%' : '';
    return '';
  };

  return (
    <div className="content-pad">
      <div className="stat-grid">
        {DASHBOARD_METRICS.map((metric) => (
          <div key={metric.id} className="stat-card">
            <div className="num">
              {metricValues[metric.id]}
              {metricSuffix(metric.id)}
            </div>
            <div className="lbl">{metric.label}</div>
          </div>
        ))}
      </div>

      <section className="metric-defs" aria-labelledby="metric-defs-title">
        <h3 id="metric-defs-title">Metric definitions</h3>
        <p className="metric-defs-lede">
          All figures below reflect the current browser session only and reset on sign-out.
        </p>
        <dl className="metric-defs-list">
          {DASHBOARD_METRICS.map((metric) => (
            <div key={metric.id} className="metric-def-item">
              <dt>{metric.label}</dt>
              <dd>{metric.definition}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="metric-defs confidence-defs" aria-labelledby="confidence-defs-title">
        <h3 id="confidence-defs-title">{CONFIDENCE_DEFINITION.title}</h3>
        <p className="metric-defs-lede">{CONFIDENCE_DEFINITION.summary}</p>
        <p className="metric-defs-formula">
          <strong>How it is calculated:</strong> {CONFIDENCE_DEFINITION.formula}
        </p>
        <dl className="metric-defs-list">
          {CONFIDENCE_DEFINITION.thresholds.map((threshold) => (
            <div key={threshold.range} className="metric-def-item">
              <dt>{threshold.range}</dt>
              <dd>{threshold.meaning}</dd>
            </div>
          ))}
        </dl>
      </section>

      {total === 0 ? (
        <div className="no-ticket">
          No conversations logged yet this session. Ask a question in Chat to populate the audit
          log.
        </div>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Question</th>
                <th>Confidence</th>
                <th>Citations</th>
                <th>Feedback</th>
                <th>Escalated</th>
              </tr>
            </thead>
            <tbody>
              {aiMsgs.map((m) => {
                const q = [...messages].reverse().find((u) => u.role === 'user' && u.id < m.id);
                return (
                  <tr key={m.id}>
                    <td>{m.time}</td>
                    <td>{q ? q.text : '—'}</td>
                    <td>
                      <span
                        className={`conf-pill conf-${confidenceBand(m.confidence)}`}
                        title={CONFIDENCE_DEFINITION.summary}
                      >
                        {formatConfidence(m.confidence)}
                      </span>
                    </td>
                    <td>{m.matches.map((mt) => `§${mt.doc.section}`).join(', ') || '—'}</td>
                    <td>{m.feedback ? (m.feedback === 'up' ? '👍' : '👎') : '—'}</td>
                    <td>{m.escalated ? m.ticketId : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
