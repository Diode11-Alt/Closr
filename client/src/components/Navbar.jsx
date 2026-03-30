import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="fixed top-0 w-full z-50 bg-[#f8f9fa]/80 backdrop-blur-xl shadow-[0px_12px_32px_rgba(43,52,55,0.04)] font-['Inter'] antialiased tracking-tight">
      <div className="flex items-center justify-between px-6 h-16 w-full max-w-full mx-auto">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="Closr logo" className="h-8 w-8 object-contain" />
            <span className="text-2xl font-black text-[#2b3437] tracking-tighter">Closr</span>
          </Link>
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={isActive('/') ? 'text-[#005ac2] border-b-2 border-[#005ac2] font-semibold px-3 py-1' : 'text-[#586064] font-medium hover:bg-[#e2e9ec] px-3 py-1 rounded-lg transition-colors'}
            >Home</Link>
            <Link
              to="/messages"
              className={isActive('/messages') ? 'text-[#005ac2] border-b-2 border-[#005ac2] font-semibold px-3 py-1' : 'text-[#586064] font-medium hover:bg-[#e2e9ec] px-3 py-1 rounded-lg transition-colors'}
            >Messages</Link>
            <Link
              to="/friends"
              className={isActive('/friends') ? 'text-[#005ac2] border-b-2 border-[#005ac2] font-semibold px-3 py-1' : 'text-[#586064] font-medium hover:bg-[#e2e9ec] px-3 py-1 rounded-lg transition-colors'}
            >Friends</Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              const isDark = document.documentElement.classList.toggle('dark');
              localStorage.setItem('theme', isDark ? 'dark' : 'light');
            }}
            className="p-2 text-[#586064] hover:bg-[#e2e9ec] rounded-full transition-colors active:scale-95"
            title="Toggle Theme"
          >
            <span className="material-symbols-outlined">
              {document.documentElement.classList.contains('dark') ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
          <Link to="/friends" className="p-2 text-[#586064] hover:bg-[#e2e9ec] rounded-full transition-colors active:scale-95">
            <span className="material-symbols-outlined">person_add</span>
          </Link>
          <button className="p-2 text-[#586064] hover:bg-[#e2e9ec] rounded-full transition-colors active:scale-95">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <Link to="/profile" className="h-8 w-8 rounded-full bg-primary-container overflow-hidden ml-2 block">
            {user?.profilePicture ? (
              <img alt="Profile" className="w-full h-full object-cover" src={user.profilePicture} />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-primary font-bold text-sm">
                {user?.username?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
          </Link>
          <button onClick={logout} className="hidden md:flex p-2 text-[#586064] hover:bg-[#e2e9ec] rounded-full transition-colors active:scale-95" title="Sign out">
            <span className="material-symbols-outlined">logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

