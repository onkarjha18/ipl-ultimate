import { Menu, Shield, LogOut, Settings, Home, Users, Database, Trophy, Gamepad2, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export type AppView =
  | 'welcome'
  | 'auth'
  | 'dashboard'
  | 'franchises'
  | 'players'
  | 'season'
  | 'match_3d'
  | 'settings'
  | 'create_room'
  | 'join_room'
  | 'lobby';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

export function Navbar({ currentView, onNavigate }: NavbarProps) {
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: AppView; label: string; icon: typeof Home }[] = user
    ? [
        { id: 'dashboard', label: 'Dashboard', icon: Home },
        { id: 'franchises', label: 'Franchises', icon: Users },
        { id: 'players', label: 'Players', icon: Database },
        { id: 'season', label: 'Tournament', icon: Trophy },
        { id: 'match_3d', label: '3D Match', icon: Gamepad2 },
        { id: 'settings', label: 'Settings', icon: Settings },
      ]
    : [
        { id: 'welcome', label: 'Home', icon: Home },
        { id: 'franchises', label: 'Franchises', icon: Users },
        { id: 'players', label: 'Players', icon: Database },
        { id: 'season', label: 'Tournament', icon: Trophy },
        { id: 'match_3d', label: '3D Match', icon: Gamepad2 },
        { id: 'settings', label: 'Settings', icon: Settings },
      ];

  function handleSelect(view: AppView) {
    onNavigate(view);
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-stadium-950/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => handleSelect(user ? 'dashboard' : 'welcome')}
          className="flex shrink-0 items-center gap-2.5 text-left"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold-400 to-amber-600 text-stadium-950 shadow-lg shadow-amber-500/20">
            <Shield className="h-5 w-5" />
          </span>
          <div className="whitespace-nowrap">
            <div className="font-display text-lg font-bold leading-none tracking-tight text-white">
              IPL <span className="text-gold-400">ULTIMATE</span>
            </div>
            <div className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
              Franchise &middot; Auction &middot; 3D
            </div>
          </div>
        </button>

        <nav className="hidden items-center gap-0.5 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-medium transition xl:px-3 xl:text-sm ${
                  active
                    ? 'bg-gold-500/15 text-gold-400 ring-1 ring-gold-500/30'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <div className="max-w-[120px] truncate text-right">
                <div className="truncate text-sm font-semibold text-white">{user.displayName}</div>
                <div className="whitespace-nowrap text-[11px] text-slate-400">
                  {user.authMode === 'supabase' ? 'Supabase' : 'Local Preview'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  void signOut().then(() => onNavigate('welcome'));
                }}
                className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 xl:text-sm"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                Sign Out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => handleSelect('auth')}
              className="whitespace-nowrap rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 px-4 py-2 text-sm font-bold text-stadium-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110"
            >
              Sign In / Play
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-xl border border-white/10 p-2 text-slate-300 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-stadium-900/95 px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium ${
                    currentView === item.id
                      ? 'bg-gold-500/15 text-gold-400'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  void signOut().then(() => onNavigate('welcome'));
                }}
                className="mt-2 flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-sm font-medium text-rose-300"
              >
                <LogOut className="h-4 w-4" />
                Sign Out ({user.displayName})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSelect('auth')}
                className="mt-2 rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 px-3 py-2.5 text-sm font-bold text-stadium-950"
              >
                Sign In / Play
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
