import React from 'react';
import { GitCompareArrows, Equal, Diff, ThumbsUp } from 'lucide-react';
import { renderMarkdown } from '../../utils/markdown';

function Section({ icon: Icon, title, children }) {
  return (
    <section className="rounded-xl border border-line bg-panel overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-line bg-panel2/40">
        <Icon size={14} className="text-accent" />
        <h4 className="text-xs font-semibold uppercase tracking-wider">{title}</h4>
      </div>
      <div className="px-4 py-3.5 text-sm">{children}</div>
    </section>
  );
}

export default function DocumentComparison({ result, docAName, docBName }) {
  if (!result) return null;
  const similarities = Array.isArray(result.similarities) ? result.similarities : [];
  const differences = Array.isArray(result.differences) ? result.differences.filter((d) => d && (d.topic || d.a || d.b)) : [];
  const recommendations = Array.isArray(result.recommendations) ? result.recommendations : [];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-3 px-4 py-5 rounded-xl border border-accent/25 bg-gradient-to-br from-accent/[0.06] to-transparent">
        <div className="text-center min-w-0">
          <p className="text-[10px] uppercase tracking-wider text-ink2/70">Document A</p>
          <p className="mt-1 text-xs font-medium truncate">{docAName}</p>
        </div>
        <GitCompareArrows size={18} className="text-accent shrink-0" />
        <div className="text-center min-w-0">
          <p className="text-[10px] uppercase tracking-wider text-ink2/70">Document B</p>
          <p className="mt-1 text-xs font-medium truncate">{docBName}</p>
        </div>
      </div>

      <Section icon={GitCompareArrows} title="Comparison">
        <div className="chat-prose text-[13px]">{renderMarkdown(result.comparison)}</div>
      </Section>

      {similarities.length > 0 && <Section icon={Equal} title="Similarities">
        <ul className="space-y-2">
          {similarities.map((s, i) => (
            <li key={i} className="flex gap-2.5 text-[13px] text-ink2 leading-relaxed">
              <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-success shrink-0" />
              {s}
            </li>
          ))}
        </ul>
      </Section>}

      {differences.length > 0 && <Section icon={Diff} title="Differences">
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="border-b border-line text-[10px] uppercase tracking-wider text-ink2/70 bg-panel2/50">
                <th className="px-3 py-2 font-medium">Topic</th>
                <th className="px-3 py-2 font-medium">Document A</th>
                <th className="px-3 py-2 font-medium">Document B</th>
              </tr>
            </thead>
            <tbody>
              {differences.map((d, i) => (
                <tr key={i} className="border-b border-line/50">
                  <td className="px-3 py-2.5 text-accent font-medium whitespace-nowrap">{d.topic}</td>
                  <td className="px-3 py-2.5 text-ink2">{d.a}</td>
                  <td className="px-3 py-2.5 text-ink2">{d.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>}

      {recommendations.length > 0 && <Section icon={ThumbsUp} title="Recommendations">
        <ul className="space-y-2">
          {recommendations.map((r, i) => (
            <li key={i} className="flex gap-2.5 text-[13px] text-ink2 leading-relaxed">
              <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-accent/60 shrink-0" />
              {r}
            </li>
          ))}
        </ul>
      </Section>}
    </div>
  );
}
