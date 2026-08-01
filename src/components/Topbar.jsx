import { useApp } from '../context/AppContext';

const TITLES = {
  chat: ['Policy & Claims Chat', 'Answers are grounded in approved documents with citations.'],
  queue: ['Escalation Queue', 'Conversations transferred to a human officer.'],
  dashboard: ['Audit Dashboard', 'Session metrics with explicit definitions for confidence and containment.'],
};

export default function Topbar() {
  const { activeTab } = useApp();
  const [title, subtitle] = TITLES[activeTab];

  return (
    <div className="topbar">
      <div>
        <h2>{title}</h2>
        <div className="sub">{subtitle}</div>
      </div>
    </div>
  );
}
