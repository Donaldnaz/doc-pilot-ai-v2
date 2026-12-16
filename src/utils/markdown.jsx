import React from 'react';

/**
 * Markdown renderer for assistant and analysis responses.
 * Supports headings, bold, italic, inline code, lists, tables,
 * horizontal rules, fenced code blocks, and paragraphs.
 */
function renderInline(text, keyBase) {
  if (text == null) return null;
  const parts = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g;
  let last = 0;
  let match;
  let i = 0;
  const str = String(text);
  while ((match = regex.exec(str)) !== null) {
    if (match.index > last) parts.push(str.slice(last, match.index));
    const token = match[0];
    if (token.startsWith('**')) {
      parts.push(<strong key={`${keyBase}-b${i}`}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('`')) {
      parts.push(<code key={`${keyBase}-c${i}`}>{token.slice(1, -1)}</code>);
    } else {
      parts.push(<em key={`${keyBase}-i${i}`}>{token.slice(1, -1)}</em>);
    }
    last = match.index + token.length;
    i += 1;
  }
  if (last < str.length) parts.push(str.slice(last));
  return parts;
}

function isTableSep(line) {
  return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
}

function splitRow(line) {
  let row = line.trim();
  if (row.startsWith('|')) row = row.slice(1);
  if (row.endsWith('|')) row = row.slice(0, -1);
  return row.split('|').map((cell) => cell.trim());
}

function renderLines(lines, keyPrefix) {
  const blocks = [];
  let i = 0;
  let list = null;
  let listType = null;
  let listKey = 0;

  const flushList = () => {
    if (!list) return;
    const Tag = listType === 'ol' ? 'ol' : 'ul';
    blocks.push(<Tag key={`${keyPrefix}-list-${listKey}`}>{list}</Tag>);
    list = null;
    listType = null;
    listKey += 1;
  };

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed || trimmed === '---' || trimmed === '***') {
      flushList();
      if (trimmed === '---' || trimmed === '***') {
        blocks.push(<hr key={`${keyPrefix}-hr-${i}`} />);
      }
      i += 1;
      continue;
    }

    if (trimmed.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      flushList();
      const header = splitRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        rows.push(splitRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div key={`${keyPrefix}-tbl-${i}`} className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                {header.map((cell, ci) => (
                  <th key={ci}>{renderInline(cell, `${keyPrefix}-th${ci}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {header.map((_, ci) => (
                    <td key={ci}>{renderInline(row[ci] || '', `${keyPrefix}-td${ri}-${ci}`)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    const heading = /^(#{1,4})\s+(.*)$/.exec(trimmed);
    if (heading) {
      flushList();
      const level = heading[1].length;
      const Tag = level === 1 ? 'h2' : level === 2 ? 'h3' : 'h4';
      blocks.push(
        <Tag key={`${keyPrefix}-h-${i}`}>{renderInline(heading[2], `${keyPrefix}-h${i}`)}</Tag>
      );
      i += 1;
      continue;
    }

    const bullet = /^[-*]\s+(.*)$/.exec(trimmed);
    const numbered = /^\d+[.)]\s+(.*)$/.exec(trimmed);
    if (bullet || numbered) {
      const nextType = numbered ? 'ol' : 'ul';
      if (!list || listType !== nextType) {
        flushList();
        list = [];
        listType = nextType;
      }
      list.push(
        <li key={`${keyPrefix}-li-${i}`}>
          {renderInline((bullet || numbered)[1], `${keyPrefix}-li${i}`)}
        </li>
      );
      i += 1;
      continue;
    }

    flushList();
    const para = [trimmed];
    i += 1;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        /^(#{1,4})\s+/.test(next) ||
        /^[-*]\s+/.test(next) ||
        /^\d+[.)]\s+/.test(next) ||
        next === '---' ||
        next === '***' ||
        (next.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1]))
      ) {
        break;
      }
      para.push(next);
      i += 1;
    }
    blocks.push(
      <p key={`${keyPrefix}-p-${i}`}>{renderInline(para.join(' '), `${keyPrefix}-p${i}`)}</p>
    );
  }

  flushList();
  return blocks;
}

export function renderMarkdown(content) {
  if (!content) return null;
  const text = String(content).replace(/\r\n/g, '\n');
  const blocks = [];
  const segments = text.split(/```/);
  segments.forEach((segment, segIndex) => {
    if (segIndex % 2 === 1) {
      blocks.push(
        <pre key={`pre-${segIndex}`}>
          <code>{segment.replace(/^\w+\n/, '')}</code>
        </pre>
      );
      return;
    }
    blocks.push(...renderLines(segment.split('\n'), `s${segIndex}`));
  });
  return blocks;
}
