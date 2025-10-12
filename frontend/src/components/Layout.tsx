import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth();
  const location = useLocation();
  const linkClass = (path: string) => `px-3 py-2 ${location.pathname === path ? 'font-bold' : ''}`;
  return (
    <div>
      <header className="flex items-center justify-between p-4 border-b">
        <div className="font-semibold">CattleCare</div>
        <nav className="space-x-2">
          <Link className={linkClass('/')} to="/">Dashboard</Link>
          <Link className={linkClass('/cows')} to="/cows">Cows</Link>
          <Link className={linkClass('/medicines')} to="/medicines">Medicines</Link>
          <Link className={linkClass('/reports')} to="/reports">Reports</Link>
          <Link className={linkClass('/settings')} to="/settings">Settings</Link>
        </nav>
        <button className="text-sm" onClick={logout}>Logout</button>
      </header>
      <main className="p-4">{children}</main>
    </div>
  );
}
