import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search as SearchIcon, Clock, ArrowRight, FileText, Filter, X } from 'lucide-react';
import { searchDocuments } from '../services/searchService';
import { useApp } from '../context/AppContext';
import FileTypeIcon from '../components/common/FileTypeIcon';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import { renderMarkdown } from '../utils/markdown';
import { formatBytes, formatDate } from '../utils/format';
import { documentPath } from '../utils/documents';

const RECENT_KEY = 'docpilot_recent_searches';
const TYPE_FILTERS = ['all', 'pdf', 'docx', 'xlsx'];
const DATE_FILTERS = [
  { id: 'any', label: 'Any time' },
  { id: '30d', label: 'Last 30 days' },
];

export default function Search() {
  const { documents } = useApp();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);
  const [running, setRunning] = useState(false);
  const [type, setType] = useState('all');
  const [date, setDate] = useState('any');
  const [recent, setRecent] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recent.slice(0, 8)));
    } catch { /* ignore */ }
  }, [recent]);

  const run = async (q) => {
    const value = (q ?? query).trim();
    if (!value) return;
    setQuery(value);
    setRunning(true);
    setResults(null);
    setSummary(null);
    setError(null);
    if (!recent.includes(value)) setRecent((r) => [value, ...r].slice(0, 8));
    try {
      const found = await searchDocuments(value, documents);
      setSummary(found.summary || null);
      setResults(found.results || []);
    } catch (err) {
      setError(err.message || 'Search failed.');
      setResults([]);
    } finally {
      setRunning(false);
    }
  };

  const filtered = (results || []).filter((r) => {
    if (type !== 'all' && r.document.fileType !== type) return false;
    if (date === '30d') {
      const then = Date.now() - 30 * 24 * 3600 * 1000;
      if (new Date(r.document.uploadDate).getTime() < then) return false;
    }
    return true;
  });

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="font-display text-[40px] leading-none tracking-tight">Search</h2>
        <p className="mt-2 text-[15px] text-ink2">Find a passage or ask a question across your documents.</p>
      </div>
      {/* Search field */}
      <div className="relative">
        <SearchIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink2/60" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && run()}
          placeholder="Search across your knowledge library…"
          className="w-full rounded-2xl border border-line bg-panel pl-12 pr-28 py-4 text-sm text-ink placeholder:text-ink2/50 outline-none focus:border-accent/50 focus:shadow-[0_0_24px_rgba(108,92,231,0.12)] transition-all"
        />
        <button
          onClick={() => run()}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-accent/90 text-white px-4 py-2.5 text-xs font-medium hover:bg-accent transition-colors cursor-pointer"
        >
          Search
        </button>
      </div>

      {/* Recent searches */}
      {recent.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Clock size={12} className="text-ink2/60" />
          {recent.map((r) => (
            <button
              key={r}
              onClick={() => run(r)}
              className="flex items-center gap-1 rounded-full border border-line bg-panel px-2.5 py-1 text-[11px] text-ink2 hover:text-accent hover:border-accent/40 cursor-pointer"
            >
              {r}
              <X
                size={10}
                className="opacity-50 hover:opacity-100"
                onClick={(e) => { e.stopPropagation(); setRecent((list) => list.filter((x) => x !== r)); }}
              />
            </button>
          ))}
        </div>
      )}

      {/* Filters */}
      {results !== null && (
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <Filter size={12} className="text-ink2/60" />
          {TYPE_FILTERS.map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`rounded-full px-2.5 py-1 border cursor-pointer ${
                type === t ? 'border-accent/40 text-accent bg-accent/10' : 'border-line text-ink2 hover:text-ink'
              }`}
            >
              {t === 'all' ? 'All types' : t.toUpperCase()}
            </button>
          ))}
          <div className="w-px h-4 bg-line" />
          {DATE_FILTERS.map((d) => (
            <button
              key={d.id}
              onClick={() => setDate(d.id)}
              className={`rounded-full px-2.5 py-1 border cursor-pointer ${
                date === d.id ? 'border-accent/40 text-accent bg-accent/10' : 'border-line text-ink2 hover:text-ink'
              }`}
            >
              {d.label}
            </button>
          ))}
          <span className="ml-auto text-ink2/70">
            {filtered.length} result{filtered.length === 1 ? '' : 's'}
          </span>
        </div>
      )}

      {/* Results */}
      {running && <LoadingState label="Searching your library…" rows={3} />}

      {error && !running && <ErrorState message={error} onRetry={() => run(query)} />}

      {summary && !running && !error && (
        <section className="rounded-xl border border-accent/20 bg-accent/[0.04] p-4">
          <p className="text-[11px] uppercase tracking-wider text-accent font-medium mb-2">Answer from your library</p>
          <div className="chat-prose text-[13px]">{renderMarkdown(summary)}</div>
        </section>
      )}

      {results !== null && !running && !error && filtered.length === 0 && !summary && (
        <EmptyState
          icon={SearchIcon}
          title={`No matches for “${query}”`}
          description="Try a different keyword, or remove filters."
        />
      )}

      {results !== null && !running && (
        <div className="space-y-3">
          {filtered.map((r, i) => {
            const linked = documents.some((d) => d.id === r.document.id);
            const className = 'block rounded-xl border border-line bg-panel p-4 hover:border-accent/40 transition-colors group';
            const body = (
              <>
              <div className="flex items-center gap-2.5">
                <FileTypeIcon fileName={r.document.name} size={15} />
                <span className="text-sm font-medium truncate group-hover:text-accent transition-colors">
                  {r.document.name}
                </span>
                <StatusBadge status={r.document.status} uploadDate={r.document.uploadDate} measured={r.document.processing?.measured} />
                {linked && <ArrowRight size={13} className="ml-auto text-ink2/50 group-hover:text-accent shrink-0" />}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink2">
                {r.highlight ? (
                  r.excerpt
                ) : (
                  <>
                    {(r.excerpt || '').split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig')).map((part, j) =>
                      part.toLowerCase() === query.toLowerCase() ? (
                        <mark key={j} className="bg-accent/15 text-accent rounded px-0.5">{part}</mark>
                      ) : (
                        part
                      )
                    )}
                  </>
                )}
              </p>
              <p className="mt-2 text-[10px] text-ink2/60">
                {(r.document.fileType || 'file').toUpperCase()} · {formatBytes(r.document.size)} · {r.document.uploadDate ? formatDate(r.document.uploadDate) : 'Library'}
                {r.page != null && <> · Page {r.page}</>}
              </p>
              </>
            );
            return linked ? (
              <Link key={`${r.document.id}-${i}`} to={documentPath(r.document.id)} className={className}>
                {body}
              </Link>
            ) : (
              <div key={`${r.document.id}-${i}`} className={className}>{body}</div>
            );
          })}
        </div>
      )}

      {results === null && !running && (
        <EmptyState
          icon={SearchIcon}
          title="Search your knowledge library"
          description="Type a question or keyword. Search checks document names and asks the assistant for matching passages."
        />
      )}
    </div>
  );
}
