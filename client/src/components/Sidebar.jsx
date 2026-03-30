import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/', icon: 'home', label: 'Home' },
  { path: '/messages', icon: 'chat_bubble', label: 'Messages' },
  { path: '/friends', icon: 'group', label: 'Friends' },
  { path: '/profile', icon: 'person', label: 'Profile' },
];

export default function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="hidden lg:flex flex-col p-4 gap-y-2 h-[calc(100vh-64px)] w-64 fixed left-0 top-16 bg-[#f1f4f6] font-['Inter'] text-sm font-medium z-40">
      {/* User Info */}
      <div className="flex items-center gap-3 p-3 mb-4">
        <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center overflow-hidden">
          {user?.profilePicture ? (
            <img alt="Profile" className="w-full h-full object-cover" src={user.profilePicture} />
          ) : (
            <span className="text-primary font-bold">{user?.username?.[0]?.toUpperCase() || 'U'}</span>
          )}
        </div>
        <div>
          <p className="text-on-surface font-semibold text-base leading-tight">{user?.username || 'User Name'}</p>
          <p className="text-on-surface-variant text-xs font-normal">Digital Sanctuary</p>
        </div>
      </div>

      {/* Navigation Items */}
      {navItems.map(item => (
        <Link
          key={item.path}
          to={item.path}
          className={
            isActive(item.path)
              ? 'flex items-center gap-3 px-4 py-3 bg-white text-[#005ac2] rounded-lg shadow-sm transition-all duration-300 ease-in-out'
              : 'flex items-center gap-3 px-4 py-3 text-[#586064] hover:text-[#2b3437] hover:bg-[#e2e9ec] rounded-lg transition-all duration-300 ease-in-out'
          }
        >
          <span className="material-symbols-outlined" style={isActive(item.path) ? { fontVariationSettings: "'FILL' 1" } : {}}>
            {item.icon}
          </span>
          <span>{item.label}</span>
        </Link>
      ))}

      <Link to="/messages" className="flex items-center gap-3 px-4 py-3 text-[#586064] hover:text-[#2b3437] hover:bg-[#e2e9ec] rounded-lg transition-all duration-300 ease-in-out">
        <span className="material-symbols-outlined">settings</span>
        <span>Settings</span>
      </Link>

      {/* New Message Button */}
      <div className="mt-auto pt-4">
        <Link to="/messages" className="w-full py-3 bg-primary text-on-primary rounded-xl font-semibold text-sm shadow-md hover:shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2">
          <span className="material-symbols-outlined text-lg">edit</span>
          New Message
        </Link>
      </div>
    </aside>
  );
}

