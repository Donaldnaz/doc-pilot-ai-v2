import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Sparkles, BarChart3,
  Search, ChevronsLeft, Zap, LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { initials } from '../../utils/format';

const NAV = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/documents', label: 'Documents', icon: FileText },
  { to: '/assistant', label: 'Assistant', icon: Sparkles },
  { to: '/analysis', label: 'Analysis', icon: BarChart3 },
  { to: '/search', label: 'Search', icon: Search },
];

export default function Sidebar({ collapsed, onToggle, mobileOpen, onCloseMobile }) {
  const { user, signOut } = useAuth();
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`
          fixed lg:sticky top-0 left-0 z-40 h-screen shrink-0 flex flex-col
          bg-sidebar/95 backdrop-blur-md border-r border-line
          transition-[width,transform] duration-300 ease-in-out
          ${collapsed ? 'w-[60px]' : 'w-[200px]'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className={`flex items-center h-14 border-b border-line shrink-0 ${collapsed ? 'justify-center px-0' : 'px-4 gap-3'}`}>
          <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center shrink-0">
            <Zap size={14} className="text-white" fill="white" />
          </div>
          {!collapsed && (
            <span className="font-display text-[18px] leading-none tracking-tight">
              DocPilot
            </span>
          )}
          <button
            onClick={onToggle}
            className={`hidden lg:flex p-1 rounded-md text-ink3 hover:text-ink hover:bg-panel2 cursor-pointer transition-colors ${collapsed ? '' : 'ml-auto'}`}
            aria-label="Toggle sidebar"
          >
            <ChevronsLeft
              size={14}
              className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onCloseMobile}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 text-[14px] font-medium
                 transition-colors cursor-pointer
                 ${collapsed ? 'justify-center rounded-xl' : 'rounded-full'}
                 ${isActive
                   ? 'bg-accent/15 text-accent'
                   : 'text-ink2 hover:text-ink hover:bg-panel2'
                 }`
              }
            >
              <Icon size={16} className="shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {user && (
          <div className={`shrink-0 border-t border-line p-2 ${collapsed ? 'flex flex-col items-center gap-2' : ''}`}>
            <div className={`flex items-center gap-2 min-w-0 ${collapsed ? 'justify-center' : 'px-1.5 py-1'}`}>
              {user.picture && !photoFailed ? (
                <img
                  src={user.picture}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoFailed(true)}
                  className="w-7 h-7 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-accent/15 text-accent text-[11px] font-semibold flex items-center justify-center shrink-0">
                  {initials(user.name || user.email)}
                </div>
              )}
              {!collapsed && (
                <div className="min-w-0">
                  <p className="text-[12px] font-medium truncate">{user.name}</p>
                  <p className="text-[10px] text-ink3 truncate">{user.email}</p>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={signOut}
              title="Sign out"
              className={`flex items-center gap-2 rounded-lg text-[12px] text-ink2 hover:text-ink hover:bg-panel2 cursor-pointer transition-colors ${collapsed ? 'p-2' : 'w-full px-2.5 py-2'}`}
            >
              <LogOut size={14} className="shrink-0" />
              {!collapsed && <span>Sign out</span>}
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
