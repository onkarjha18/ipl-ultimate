import { useEffect, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { FranchisesScreen } from './components/FranchisesScreen';
import { Navbar, type AppView } from './components/Navbar';
import { SettingsScreen } from './components/SettingsScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import { AuthProvider, useAuth } from './context/AuthContext';

function AppShell() {
  const { user, loading } = useAuth();
  const [view, setView] = useState<AppView>('welcome');

  useEffect(() => {
    if (!loading && user && (view === 'welcome' || view === 'auth')) {
      setView('dashboard');
    }
    if (!loading && !user && view === 'dashboard') {
      setView('auth');
    }
  }, [loading, user, view]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stadium-950 text-slate-300">
        Loading IPL Ultimate...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar currentView={view} onNavigate={setView} />
      <main className="flex-1">
        {view === 'welcome' && <WelcomeScreen onNavigate={setView} />}
        {view === 'auth' && <AuthScreen onNavigate={setView} />}
        {view === 'dashboard' && <DashboardScreen onNavigate={setView} />}
        {view === 'franchises' && <FranchisesScreen />}
        {view === 'settings' && <SettingsScreen />}
      </main>
      <footer className="border-t border-white/5 py-5 text-center text-xs text-slate-500">
        IPL Ultimate &middot; Original placeholder franchise artwork &middot; Built step-by-step
      </footer>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
export default App;
