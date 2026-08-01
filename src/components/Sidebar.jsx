import { isOpsRole } from '../utils/validation';
import { useApp } from '../context/AppContext';
import { policyName } from '../data/policies';
import { ROLES } from '../data/roles';

export default function Sidebar() {
  const { role, name, policyId, activeTab, queue, setActiveTab, signOut } = useApp();

  const roleObj = ROLES.find((r) => r.id === role);
  const canSeeOps = isOpsRole(role);
  const openTickets = queue.filter((t) => t.status === 'Open').length;

  return (
    <div className="sidebar">
      <div className="sb-brand">
        <div className="brand-mark">A</div>
        <div className="sb-brand-name">AfyaSure</div>
      </div>

      <div className="sb-user">
        <div className="name">{name}</div>
        <span className="role-tag">{roleObj?.title}</span>
        <div className="scheme">
          {policyId ? policyName(policyId) : canSeeOps ? 'Cross-scheme access' : ''}
        </div>
      </div>

      <div className="sb-nav">
        <button
          type="button"
          className={activeTab === 'chat' ? 'active' : ''}
          onClick={() => setActiveTab('chat')}
        >
          💬 <span className="label">Chat</span>
        </button>

        {canSeeOps && (
          <button
            type="button"
            className={activeTab === 'queue' ? 'active' : ''}
            onClick={() => setActiveTab('queue')}
          >
            📋 <span className="label">Escalation Queue</span>
            {openTickets > 0 && <span className="badge">{openTickets}</span>}
          </button>
        )}

        {canSeeOps && (
          <button
            type="button"
            className={activeTab === 'dashboard' ? 'active' : ''}
            onClick={() => setActiveTab('dashboard')}
          >
            📊 <span className="label">Audit Dashboard</span>
          </button>
        )}
      </div>

      <div className="sb-foot">
        <button type="button" onClick={signOut}>
          Sign out
        </button>
      </div>
    </div>
  );
}
