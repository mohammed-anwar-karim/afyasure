import { isOpsRole } from '../utils/validation';
import { useApp } from '../context/AppContext';

export default function MobileNav() {
  const { role, activeTab, queue, setActiveTab } = useApp();

  const canSeeOps = isOpsRole(role);
  const openTickets = queue.filter((t) => t.status === 'Open').length;

  return (
    <nav className="mobile-nav" aria-label="Main navigation">
      <button
        type="button"
        className={activeTab === 'chat' ? 'active' : ''}
        onClick={() => setActiveTab('chat')}
      >
        <span aria-hidden="true">💬</span>
        Chat
      </button>
      {canSeeOps && (
        <button
          type="button"
          className={activeTab === 'queue' ? 'active' : ''}
          onClick={() => setActiveTab('queue')}
        >
          <span aria-hidden="true">📋</span>
          Queue
          {openTickets > 0 && <span className="mobile-badge">{openTickets}</span>}
        </button>
      )}
      {canSeeOps && (
        <button
          type="button"
          className={activeTab === 'dashboard' ? 'active' : ''}
          onClick={() => setActiveTab('dashboard')}
        >
          <span aria-hidden="true">📊</span>
          Audit
        </button>
      )}
    </nav>
  );
}
