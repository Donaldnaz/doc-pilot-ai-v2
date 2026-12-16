import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, LayoutGrid, List as ListIcon, UploadCloud, Pencil, Trash2, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import DocumentCard from '../components/documents/DocumentCard';
import DocumentTable from '../components/documents/DocumentTable';
import DocumentUploader from '../components/documents/DocumentUploader';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import Button from '../components/common/Button';
import { fileTypeInfo } from '../utils/format';

const STATUSES = ['all', 'ready', 'processing', 'uploaded', 'failed'];

export default function Documents() {
  const { documents, loading, renameDocument, removeDocument, uploadDocument, refreshDocuments } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useState('grid');
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [refreshing, setRefreshing] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [removeTarget, setRemoveTarget] = useState(null);
  const [removeError, setRemoveError] = useState('');
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    const fromUrl = searchParams.get('status') || 'all';
    if (STATUSES.includes(fromUrl)) setStatusFilter(fromUrl);
  }, [searchParams]);

  const types = useMemo(
    () => ['all', ...new Set(documents.map((d) => d.fileType))],
    [documents]
  );

  const filtered = useMemo(
    () =>
      documents.filter((d) => {
        if (query && !d.name.toLowerCase().includes(query.toLowerCase())) return false;
        if (typeFilter !== 'all' && d.fileType !== typeFilter) return false;
        if (statusFilter !== 'all' && d.status !== statusFilter) return false;
        return true;
      }),
    [documents, query, typeFilter, statusFilter]
  );

  const setStatus = (status) => {
    setStatusFilter(status);
    const next = new URLSearchParams(searchParams);
    if (status === 'all') next.delete('status');
    else next.set('status', status);
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setQuery('');
    setTypeFilter('all');
    setStatus('all');
  };

  const refresh = async () => {
    setRefreshing(true);
    try { await refreshDocuments(); } catch { /* surfaced by context on next load */ }
    finally { setRefreshing(false); }
  };

  const openRename = (doc) => {
    setRenameTarget(doc);
    setRenameValue(doc.name.replace(/\.[^.]+$/, ''));
  };
  const openRemove = (doc) => {
    setRemoveError('');
    setRemoveTarget(doc);
  };

  const doRename = () => {
    if (!renameTarget || !renameValue.trim()) return;
    let name = renameValue.trim();
    if (!/\.[a-z0-9]+$/i.test(name)) name = `${name}.${renameTarget.fileType}`;
    renameDocument(renameTarget.id, name);
    setRenameTarget(null);
  };

  const doRemove = async () => {
    if (!removeTarget || removing) return;
    setRemoving(true);
    setRemoveError('');
    try {
      await removeDocument(removeTarget.id);
      setRemoveTarget(null);
    } catch (err) {
      setRemoveError(err.message || 'Could not delete this document. It is still in your library.');
    } finally {
      setRemoving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 max-w-7xl mx-auto">
        <LoadingState label="Loading your documents…" rows={4} />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[40px] leading-none tracking-tight">Documents</h2>
          <p className="mt-2 text-[15px] text-ink2">{documents.length} in this library. Open a file to read it or ask about it.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={refresh} disabled={refreshing}>
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Refresh
          </Button>
          <Button onClick={() => setShowUpload(true)}>
            <UploadCloud size={15} /> Upload
          </Button>
        </div>
      </div>

      {/* Header row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink2/60" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search documents…"
            className="w-full rounded-lg border border-line bg-panel pl-9 pr-3 py-2 text-sm text-ink placeholder:text-ink2/50 outline-none focus:border-accent/50 transition-colors"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-lg border border-line bg-panel px-2.5 py-2 text-xs text-ink2 cursor-pointer outline-none focus:border-accent/50"
          title="Filter by file type"
        >
          {types.map((t) => (
            <option key={t} value={t}>
              {t === 'all' ? 'All types' : (fileTypeInfo(`x.${t}`).label)}
            </option>
          ))}
        </select>

        <div className="flex rounded-lg border border-line bg-panel overflow-hidden">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`px-3 py-2 text-[13px] capitalize transition-colors cursor-pointer ${
                statusFilter === s ? 'bg-accent/15 text-accent' : 'text-ink2 hover:text-ink'
              }`}
            >
              {s === 'all' ? 'All' : s}
            </button>
          ))}
        </div>

        <div className="flex rounded-lg border border-line bg-panel overflow-hidden">
          <button
            onClick={() => setView('grid')}
            className={`p-2 cursor-pointer ${view === 'grid' ? 'text-accent bg-accent/10' : 'text-ink2 hover:text-ink'}`}
            title="Grid view"
          >
            <LayoutGrid size={15} />
          </button>
          <button
            onClick={() => setView('list')}
            className={`p-2 cursor-pointer ${view === 'list' ? 'text-accent bg-accent/10' : 'text-ink2 hover:text-ink'}`}
            title="List view"
          >
            <ListIcon size={15} />
          </button>
        </div>

      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={UploadCloud}
          title={documents.length === 0 ? 'No documents yet' : 'No documents match your filters'}
          description={
            documents.length === 0
              ? 'Upload your first document to start analysing it with the assistant.'
              : 'Try clearing the search or filters, or use a different keyword.'
          }
          action={
            documents.length === 0
              ? <Button onClick={() => setShowUpload(true)}><UploadCloud size={15} /> Upload Document</Button>
              : <Button variant="secondary" onClick={clearFilters}>Clear filters</Button>
          }
        />
      ) : view === 'grid' ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((doc) => (
            <DocumentCard key={doc.id} doc={doc} onRename={openRename} onRemove={openRemove} />
          ))}
        </div>
      ) : (
        <DocumentTable documents={filtered} onRename={openRename} onRemove={openRemove} />
      )}

      {/* Upload modal */}
      <Modal
        open={showUpload}
        onClose={() => setShowUpload(false)}
        title="Upload documents"
        width="max-w-xl"
      >
        <DocumentUploader
          onUpload={async (file) => {
            const id = await uploadDocument(file);
            return id;
          }}
        />
      </Modal>

      {/* Rename modal */}
      <Modal
        open={!!renameTarget}
        onClose={() => setRenameTarget(null)}
        title="Rename document"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setRenameTarget(null)}>Cancel</Button>
            <Button size="sm" onClick={doRename}><Pencil size={13} /> Save</Button>
          </>
        }
      >
        <label className="block mb-1.5 text-xs text-ink2">Document name</label>
        <input
          autoFocus
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && doRename()}
          className="w-full rounded-lg border border-line bg-panel2/70 px-3 py-2 text-sm text-ink outline-none focus:border-accent/50"
        />
        <p className="mt-2 text-[10px] text-ink2/70">
          Renaming updates the document record in your workspace.
        </p>
      </Modal>

      {/* Remove confirm modal */}
      <Modal
        open={!!removeTarget}
        onClose={() => { if (!removing) setRemoveTarget(null); }}
        title="Remove document"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setRemoveTarget(null)} disabled={removing}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={doRemove} disabled={removing}>
              <Trash2 size={13} /> {removing ? 'Removing…' : 'Remove'}
            </Button>
          </>
        }
      >
        <p className="text-ink2 leading-relaxed">
          Remove <span className="text-ink font-medium">{removeTarget?.name}</span> from your library?
          This only finishes if the library accepts the delete.
        </p>
        {removeError && (
          <p className="mt-3 text-sm text-danger leading-relaxed" role="alert">{removeError}</p>
        )}
      </Modal>
    </div>
  );
}
