import { useApp } from '../context/AppContext';
import { isOpsRole } from '../utils/validation';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import MobileNav from './MobileNav';
import ChatArea from './chat/ChatArea';
import Queue from './Queue';
import Dashboard from './Dashboard';

export default function AppShell() {
  const { activeTab, role } = useApp();
  const canSeeOps = isOpsRole(role);

  return (
    <>
      <div className="shell">
        <Sidebar />
        <div className="main">
          <Topbar />
          {activeTab === 'chat' && <ChatArea />}
          {activeTab === 'queue' && canSeeOps && <Queue />}
          {activeTab === 'dashboard' && canSeeOps && <Dashboard />}
        </div>
      </div>
      <MobileNav />
    </>
  );
}
