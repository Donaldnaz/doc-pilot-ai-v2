import React from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb, ShieldAlert, ThumbsUp, ListChecks, CalendarClock, Tags, HelpCircle, FileText } from 'lucide-react';
import { renderMarkdown } from '../../utils/markdown';
import { documentPath, resolveLibraryDocument } from '../../utils/documents';
import { useApp } from '../../context/AppContext';

function Section({ icon: Icon, title, children, accent = 'accent' }) {
  return (
    <section className="rounded-xl border border-line bg-panel overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-line bg-panel2/40">
        <Icon size={14} className={accent === 'accent' ? 'text-accent' : 'text-success'} />
        <h4 className="text-xs font-semibold uppercase tracking-wider">{title}</h4>
      </div>
      <div className="px-4 py-3.5 text-sm">{children}</div>
    </section>
  );
}

function asList(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function BulletList({ items }) {
  return (
    <ul className="space-y-2">
      {asList(items).map((item, i) => {
        if (typeof item === 'string') {
          return (
            <li key={i} className="flex gap-2.5 text-[13px] leading-relaxed text-ink2">
              <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-accent/60 shrink-0" />
              <span>{item}</span>
            </li>
          );
        }
        if (!item || typeof item !== 'object' || !item.text) {
          return (
            <li key={i} className="flex gap-2.5 text-[13px] leading-relaxed text-ink2">
              <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-accent/60 shrink-0" />
              <span>{String(item)}</span>
            </li>
          );
        }
        return (
          <li key={i} className="rounded-lg bg-panel2/50 border border-line/70 px-3 py-2.5">
            <span className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-semibold border mb-1.5 ${
              item.level === 'High' ? 'text-red-300 bg-red-500/10 border-red-500/30'
              : item.level === 'Medium' ? 'text-amber-300 bg-amber-400/10 border-amber-400/30'
              : 'text-success bg-success/10 border-success/30'
            }`}>
              {item.level} risk
            </span>
            <p className="text-[13px] text-ink leading-relaxed">{item.text}</p>
          </li>
        );
      })}
    </ul>
  );
}

export default function AnalysisResults({ result, documentName }) {
  const { documents } = useApp();
  const r = result;
  if (!r) return null;
  const findings = asList(r.keyFindings);
  const risks = asList(r.risks);
  const recommendations = asList(r.recommendations);
  const actions = asList(r.actionItems);
  const dates = asList(r.dates);
  const entities = asList(r.entities);
  const questions = asList(r.questions);
  const sources = asList(r.sources);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-accent/25 bg-gradient-to-br from-accent/[0.06] to-transparent px-4 py-4">
        <p className="text-[10px] uppercase tracking-wider text-accent/80 font-medium">{r.title || 'Analysis'}</p>
        <p className="mt-1.5 text-xs text-ink2">{documentName ? `Analysis of ${documentName}` : ''}</p>
        <div className="mt-2.5 chat-prose text-[13px] leading-relaxed">{renderMarkdown(r.summary)}</div>
      </div>

      {findings.length > 0 && (
        <Section icon={Lightbulb} title="Key findings">
          <BulletList items={findings} />
        </Section>
      )}

      {risks.length > 0 && (
        <Section icon={ShieldAlert} title="Risks">
          <BulletList items={risks} />
        </Section>
      )}

      {recommendations.length > 0 && (
        <Section icon={ThumbsUp} title="Recommendations" accent="success">
          <BulletList items={recommendations} />
        </Section>
      )}

      {actions.length > 0 && (
        <Section icon={ListChecks} title="Action items">
          <ul className="space-y-2">
            {actions.map((item, i) => {
              const text = typeof item === 'string' ? item : item.text || item.description || '';
              const owner = typeof item === 'object' ? item.owner : null;
              const due = typeof item === 'object' ? item.due : null;
              return (
              <li key={i} className="rounded-lg bg-panel2/50 border border-line/70 px-3 py-2.5 flex flex-wrap items-center gap-2">
                <span className="text-[13px] text-ink flex-1 min-w-[200px]">{text}</span>
                {owner && <span className="rounded-md bg-accent/10 border border-accent/25 px-1.5 py-0.5 text-[10px] text-accent">{owner}</span>}
                {due && <span className="rounded-md bg-panel border border-line px-1.5 py-0.5 text-[10px] text-ink2 font-mono">{due}</span>}
              </li>
              );
            })}
          </ul>
        </Section>
      )}

      {dates.length > 0 && (
        <Section icon={CalendarClock} title="Important dates">
          <ul className="space-y-2">
            {dates.map((d, i) => (
              <li key={i} className="rounded-lg bg-panel2/50 border border-line/70 px-3 py-2.5">
                {typeof d === 'string' ? (
                  <p className="text-[13px] text-ink2 leading-relaxed">{d}</p>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-mono text-accent">{d.date}</span>
                      <span className="text-[10px] text-ink2/70">{d.source}</span>
                    </div>
                    <p className="mt-1 text-[13px] text-ink2 leading-relaxed">{d.description}</p>
                  </>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {entities.length > 0 && (
        <Section icon={Tags} title="Entities">
          <div className="space-y-3">
            {entities.filter((group) => group && typeof group === 'object').map((group) => (
              <div key={group.type}>
                <p className="text-[10px] uppercase tracking-wider text-ink2/70 mb-1.5">{group.type}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(Array.isArray(group.values) ? group.values : []).map((v, i) => (
                    <span key={i} className="rounded-full border border-line bg-panel2/60 px-2.5 py-1 text-[11px] text-ink2">{v}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {questions.length > 0 && (
        <Section icon={HelpCircle} title="Questions to ask">
          <ol className="space-y-2">
            {questions.map((q, i) => (
              <li key={i} className="flex gap-3 text-[13px] leading-relaxed text-ink2">
                <span className="shrink-0 w-5 h-5 rounded-full bg-accent/10 border border-accent/25 text-accent text-[10px] font-mono flex items-center justify-center mt-0.5">{i + 1}</span>
                {q}
              </li>
            ))}
          </ol>
        </Section>
      )}

      {sources.length > 0 && (
        <Section icon={FileText} title="Source references" accent="success">
          <ul className="space-y-2">
            {sources.map((source, i) => {
              const doc = resolveLibraryDocument(source, documents);
              const label = source.documentName || doc?.name || 'Document';
              const inner = (
                <span className="text-[13px] text-ink2">
                  {label}{source.page != null ? ` · page ${source.page}` : ''}
                </span>
              );
              return (
                <li key={i}>
                  {doc ? <Link to={documentPath(doc.id)} className="hover:text-accent">{inner}</Link> : inner}
                </li>
              );
            })}
          </ul>
        </Section>
      )}
    </div>
  );
}
