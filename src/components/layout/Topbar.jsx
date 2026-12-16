import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const TITLES = {
  '/': 'Home',
  '/documents': 'Documents',
  '/assistant': 'Assistant',
  '/analysis': 'Analysis',
  '/search': 'Search',
};

function titleFor(pathname, pageTitle) {
  const onDocument = pathname.startsWith('/documents/') && pathname.length > '/documents/'.length;
  if (onDocument) return pageTitle || 'Document';
  return TITLES[pathname] || 'DocPilot';
}

export default function Topbar({ onOpenMobile }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { pageTitle } = useApp();
  const title = titleFor(location.pathname, pageTitle);

  return (
    <header className="shrink-0 flex items-center gap-2 px-4 border-b border-line/80 bg-bg/70 backdrop-blur-md sticky top-0 z-20" style={{ height: '52px' }}>
      <button
        onClick={onOpenMobile}
        className="lg:hidden p-1.5 rounded-md text-ink2 hover:text-ink hover:bg-panel cursor-pointer"
        aria-label="Open navigation"
      >
        <Menu size={17} />
      </button>

      <h1 className="text-[14px] font-semibold truncate">{title}</h1>

      <div className="flex-1" />

      <button
        onClick={() => navigate('/search')}
        className="flex items-center gap-1.5 rounded-lg border border-line bg-panel/80 px-2.5 py-1.5 text-[12px] text-ink2 hover:text-ink hover:border-line2 transition-colors cursor-pointer"
        title="Search (Ctrl+K)"
      >
        <Search size={13} />
        <span className="hidden sm:inline">Search</span>
        <kbd className="hidden md:inline rounded border border-line px-1 py-0.5 text-[10px] font-mono text-ink3">Ctrl K</kbd>
      </button>
    </header>
  );
}
