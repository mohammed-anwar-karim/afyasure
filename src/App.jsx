import { AppProvider, useApp } from './context/AppContext';
import Login from './components/Login';
import AppShell from './components/AppShell';
import ErrorBoundary from './components/ErrorBoundary';
import Toast from './components/Toast';

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}

function AppContent() {
  const { screen, error, dismissError } = useApp();

  return (
    <div className="app-root">
      <Toast message={error} onDismiss={dismissError} />
      {screen === 'login' ? <Login /> : <AppShell />}
    </div>
  );
}
