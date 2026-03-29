import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/', icon: 'home', label: 'Home' },
  { path: '/messages', icon: 'chat_bubble', label: 'Messages' },
  { path: '/friends', icon: 'group', label: 'Friends' },
  { path: '/profile', icon: 'person', label: 'Profile' },
];

export default function BottomNav() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="md:hidden fixed bottom-0 w-full h-16 bg-surface/90 backdrop-blur-md flex items-center justify-around px-4 border-t border-outline-variant/10 z-50">
      {navItems.map(item => (
        <Link
          key={item.path}
          to={item.path}
          className={`flex flex-col items-center gap-1 p-2 ${isActive(item.path) ? 'text-primary' : 'text-on-surface-variant'}`}
        >
          <span
            className="material-symbols-outlined"
            style={isActive(item.path) ? { fontVariationSettings: "'FILL' 1" } : {}}
          >{item.icon}</span>
          <span className={`text-[10px] ${isActive(item.path) ? 'font-bold' : 'font-medium'}`}>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
