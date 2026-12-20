
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { label: 'Dashboard', path: '/', icon: 'dashboard' },
    { label: 'Shipments', path: '/shipments', icon: 'local_shipping' },
    { label: 'Quotes', path: '/quotes', icon: 'description' },
    { label: 'Customers', path: '/customers', icon: 'groups' },
    { label: 'Warehouse', path: '/warehouse', icon: 'warehouse' },
    { label: 'AI Agents', path: '/ai', icon: 'smart_toy' },
    { label: 'Integrations', path: '/integrations', icon: 'hub' },
    { label: 'Settings', path: '/settings', icon: 'settings' },
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  return (
    <aside className="w-64 flex flex-col bg-surface-light dark:bg-surface-dark border-r border-slate-200 dark:border-slate-800 flex-shrink-0 transition-all duration-300 hidden md:flex">
      <div className="p-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="size-8 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg shadow-primary/30">
            <span className="material-symbols-outlined text-xl">sailing</span>
          </div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">FreightFlow Pro</h1>
        </Link>
      </div>

      <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
              isActive(item.path)
                ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-blue-400 font-semibold border-l-4 border-primary'
                : 'text-slate-500 hover:bg-background-light dark:text-slate-400 dark:hover:bg-background-dark hover:text-slate-900 dark:hover:text-white border-l-4 border-transparent'
            }`}
          >
            <span className={`material-symbols-outlined ${isActive(item.path) ? 'filled' : ''}`}>
              {item.icon}
            </span>
            <span className="text-sm">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 p-2 rounded-lg bg-background-light dark:bg-background-dark transition-colors duration-300">
          <div className="size-9 rounded-full bg-cover bg-center border border-slate-200 dark:border-slate-700" 
               style={{ backgroundImage: 'url("https://picsum.photos/100")' }}></div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-sm font-bold text-slate-900 dark:text-white truncate">Alex Morgan</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate">Logistics Manager</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
