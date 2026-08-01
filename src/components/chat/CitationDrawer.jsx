import { useApp } from '../../context/AppContext';
import { CONFIDENCE_DEFINITION, formatConfidence } from '../../data/metrics';

export default function CitationDrawer({ message: m }) {
  const { closeDrawer } = useApp();

  if (!m) {
    return (
      <div className="drawer drawer-idle" aria-hidden="true">
        <div className="drawer-empty">
          Select a citation chip on an answer to view the source clause.
        </div>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        className="drawer-backdrop"
        aria-label="Close citation drawer"
        onClick={closeDrawer}
      />
      <div className="drawer drawer-open">
        <button type="button" className="close-drawer" onClick={closeDrawer}>
          ✕
        </button>
        <h4>Source evidence</h4>
        <div className="drawer-sub">
          {m.matches.length} clause{m.matches.length > 1 ? 's' : ''} retrieved for this answer
        </div>
        <div className="stamp" title={CONFIDENCE_DEFINITION.summary}>
          {formatConfidence(m.confidence)}
        </div>
        <p className="confidence-note">{CONFIDENCE_DEFINITION.summary}</p>

        {m.matches.map((mt) => (
          <div key={mt.doc.id} className="clause-card">
            <div className="ctitle">
              §{mt.doc.section} — {mt.doc.title}
            </div>
            <div className="cmeta mono">
              {mt.doc.policyId} · {mt.doc.version} · effective {mt.doc.effective}
            </div>
            <div className="ctext">{mt.doc.text}</div>
          </div>
        ))}
      </div>
    </>
  );
}
