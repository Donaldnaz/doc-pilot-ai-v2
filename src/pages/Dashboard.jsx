import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UploadCloud, ArrowRight, MessageSquareText, BarChart3, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import LoadingState from '../components/common/LoadingState';
import StatusBadge from '../components/common/StatusBadge';
import FileTypeIcon from '../components/common/FileTypeIcon';
import Button from '../components/common/Button';
import { formatBytes, formatDate } from '../utils/format';
import { documentPath, isLongPreparing, isPreparingStatus } from '../utils/documents';

const EXAMPLES = [
  'Summarise the latest document.',
  'What are the key risks?',
  'Which dates or deadlines are mentioned?',
];

const ACTIONS = [
  { to: '/assistant', title: 'Ask', text: 'Get an answer with the passage it came from.', icon: MessageSquareText },
  { to: '/analysis', title: 'Analyse', text: 'Summarise, find risks, or compare two files.', icon: BarChart3 },
  { to: '/search', title: 'Search', text: 'Look up a name, date, or phrase in the library.', icon: Search },
];

export default function Dashboard() {
  const { documents, loading } = useApp();
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0];
  const navigate = useNavigate();
  const [question, setQuestion] = useState('');

  const preparingDocs = documents.filter((d) => isPreparingStatus(d.status));
  const staleCount = preparingDocs.filter((d) => isLongPreparing(d)).length;

  const recent = [...documents]
    .sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate))
    .slice(0, 5);

  const ask = (event) => {
    event.preventDefault();
    const prompt = question.trim();
    if (!prompt) return;
    navigate('/assistant', { state: { prompt } });
  };

  if (loading) return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto">
      <LoadingState label="Loading your documents…" rows={4} />
    </div>
  );

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[40px] leading-[0.95] tracking-tight md:text-[52px]">
            {firstName ? `${firstName}, what should we read?` : 'What should we read?'}
          </h2>
          <p className="mt-3 max-w-xl text-[15px] text-ink2">
            {staleCount > 0
              ? `${staleCount} ${staleCount === 1 ? 'file is' : 'files are'} still being prepared. The library has not marked them ready. You can still ask about what you have uploaded.`
              : preparingDocs.length > 0
                ? `${preparingDocs.length} ${preparingDocs.length === 1 ? 'file is' : 'files are'} still processing. You can still ask about what you have uploaded.`
                : 'Ask a question, or open a file below.'}
          </p>
        </div>
        <Button onClick={() => navigate('/documents')}>
          <UploadCloud size={14} /> Upload
        </Button>
      </div>

      <form onSubmit={ask} className="relative">
        <label htmlFor="ask" className="sr-only">Ask about your documents</label>
        <input
          id="ask"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about your documents…"
          className="w-full rounded-2xl border border-line bg-panel/95 px-4 py-4 pr-24 text-[15px] text-ink placeholder:text-ink3 outline-none focus:border-accent/50"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-accent px-3.5 py-2 text-[13px] font-medium text-white hover:bg-accent/90 cursor-pointer"
        >
          Ask
        </button>
      </form>

      <section className="grid gap-3 sm:grid-cols-3">
        {ACTIONS.map(({ to, title, text, icon: Icon }) => (
          <Link key={to} to={to} className="rounded-2xl border border-line bg-panel/95 p-4 hover:border-accent/40 transition-colors">
            <Icon size={16} className="text-accent" />
            <p className="mt-3 text-[15px] font-semibold">{title}</p>
            <p className="mt-1 text-[13px] text-ink2 leading-relaxed">{text}</p>
          </Link>
        ))}
      </section>

      <section>
        <h3 className="text-[15px] font-semibold">Try a question</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((prompt) => (
            <Link
              key={prompt}
              to="/assistant"
              state={{ prompt }}
              className="rounded-full border border-line bg-panel/95 px-3 py-1.5 text-[13px] text-ink2 hover:text-ink hover:border-line2"
            >
              {prompt}
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-panel/95 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-line">
          <h3 className="text-[15px] font-semibold">Recent documents</h3>
          <Link to="/documents" className="flex items-center gap-1 text-[13px] text-accent hover:underline">
            View all <ArrowRight size={13} />
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="px-5 py-8 text-[14px] text-ink2 text-center">No documents yet. Upload a file to get started.</p>
        ) : recent.map((doc, i) => (
          <Link
            key={doc.id}
            to={documentPath(doc.id)}
            className={`flex items-center gap-3 px-5 py-4 hover:bg-panel2/70 transition-colors ${i < recent.length - 1 ? 'border-b border-line/70' : ''}`}
          >
            <FileTypeIcon fileName={doc.name} size={16} />
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium truncate">{doc.name}</p>
              <p className="text-[13px] text-ink2 mt-0.5">
                {(doc.fileType || 'file').toUpperCase()} · {formatBytes(doc.size)} · {formatDate(doc.uploadDate)}
              </p>
            </div>
            <StatusBadge status={doc.status} uploadDate={doc.uploadDate} measured={doc.processing?.measured} />
          </Link>
        ))}
      </section>
    </div>
  );
}
