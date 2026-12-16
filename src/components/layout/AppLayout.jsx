import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import BlobField from './BlobField';
import SignIn from '../../pages/SignIn';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 1280 && window.innerWidth >= 1024);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, notice, clearNotice } = useAuth();
  const { error } = useApp();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        navigate('/search');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [navigate]);

  if (!user) {
    return (
      <div className="relative min-h-screen overflow-y-auto bg-bg text-ink">
        <BlobField />
        <SignIn />
      </div>
    );
  }

  return (
    <div className="relative flex h-screen overflow-hidden bg-bg text-ink">
      <BlobField />

      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((v) => !v)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="relative z-10 flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar onOpenMobile={() => setMobileOpen(true)} />

        {notice && (
          <div className="px-4 pt-3 shrink-0">
            <div className="flex items-start justify-between gap-3 rounded-xl border border-accent/25 bg-accent/5 px-4 py-2.5 text-[13px] text-ink">
              <p>{notice}</p>
              <button type="button" onClick={clearNotice} className="text-ink3 hover:text-ink cursor-pointer shrink-0">Dismiss</button>
            </div>
          </div>
        )}

        {error && (
          <div className="px-4 pt-3 shrink-0">
            <div className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-2.5 text-[12px] text-danger">
              {error}
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
