/**
 * 轻量级 Markdown 渲染组件
 *
 * 支持：标题 / 加粗 / 代码 / 表格 / 列表 / 引用 / 图片 / 链接 / 【关键词】
 * 不依赖第三方库，纯 React 实现
 */
import { Fragment } from 'react';

// 行内样式匹配器
function parseInline(text, keyPrefix = '') {
  const parts = [];
  // 用正则按优先级依次分割：图片 → 链接 → 加粗 → 行内代码 → 【】标记 → 普通文本
  const regex = /(!\[.*?\]\(.*?\))|(\[.*?\]\(.*?\))|(\*\*(.+?)\*\*)|(`(.+?)`)|(【(.+?)】)/g;
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = regex.exec(text)) !== null) {
    // 前一段普通文本
    if (match.index > lastIndex) {
      parts.push(
        <span key={`${keyPrefix}t${idx++}`}>
          {text.slice(lastIndex, match.index)}
        </span>
      );
    }

    if (match[1]) {
      // 图片 ![alt](url)
      const inner = match[1].match(/!\[(.*?)\]\((.*?)\)/);
      if (inner) {
        parts.push(
          <img
            key={`${keyPrefix}img${idx++}`}
            src={inner[2]}
            alt={inner[1]}
            loading="lazy"
            className="markdown-image"
          />
        );
      }
    } else if (match[2]) {
      // 链接 [text](url)
      const inner = match[2].match(/\[(.*?)\]\((.*?)\)/);
      if (inner) {
        parts.push(
          <a key={`${keyPrefix}a${idx++}`} href={inner[2]} target="_blank" rel="noopener noreferrer">
            {inner[1]}
          </a>
        );
      }
    } else if (match[3]) {
      // 加粗 **text**
      parts.push(
        <strong key={`${keyPrefix}b${idx++}`}>{match[4]}</strong>
      );
    } else if (match[5]) {
      // 行内代码 `code`
      parts.push(
        <code key={`${keyPrefix}c${idx++}`}>{match[6]}</code>
      );
    } else if (match[7]) {
      // 【关键词】→ 标签样式
      parts.push(
        <span key={`${keyPrefix}k${idx++}`} className="tag-keyword">
          {match[7]}
        </span>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  // 剩余文本
  if (lastIndex < text.length) {
    parts.push(
      <span key={`${keyPrefix}t${idx++}`}>{text.slice(lastIndex)}</span>
    );
  }

  return parts.length > 0 ? parts : text;
}

/**
 * 判断一行是否是表格分隔行（|---|---|）
 */
function isTableSeparator(line) {
  return /^\|[\s:-]+\|/.test(line) && line.includes('---');
}

/**
 * 解析 Markdown 表格
 * 输入：以 | 开头的连续行
 */
function parseTableLines(lines) {
  // 跳过分隔行
  const dataLines = lines.filter(l => !isTableSeparator(l.trim()));
  if (dataLines.length < 1) return null;

  const rows = dataLines.map(line => {
    const cells = line.split('|')
      .map(c => c.trim())
      .filter(c => c !== '');
    return cells;
  });

  if (rows.length === 0) return null;
  const headers = rows[0];
  const body = rows.slice(1);

  return (
    <div className="markdown-table-wrapper" key={`table-${lines[0]?.slice(0, 30) || 'unknown'}`}>
      <table className="markdown-table">
        <thead>
          <tr>{headers.map((h, i) => <th key={i}>{parseInline(h, `th${i}`)}</th>)}</tr>
        </thead>
        <tbody>
          {body.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => (
                <td key={ci}>{parseInline(cell, `td${ri}-${ci}`)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function MarkdownRenderer({ text }) {
  if (!text) return null;

  // 统一换行符
  const normalized = text.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const elements = [];
  let idx = 0;

  // 按块处理
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // 空行 → 跳过
    if (line.trim() === '') {
      i++;
      // 不加额外的 <br/>，用 margin 控制间距
      continue;
    }

    // 水平分割线 ---
    if (/^-{3,}$/.test(line.trim())) {
      elements.push(<hr key={`hr${idx++}`} className="markdown-hr" />);
      i++;
      continue;
    }

    // 标题 ## / ### / ####
    const headerMatch = line.match(/^(#{1,4})\s+(.+)/);
    if (headerMatch) {
      const level = headerMatch[1].length;
      const Tag = level <= 2 ? 'h3' : level === 3 ? 'h4' : 'h5';
      elements.push(
        <Tag key={`h${idx++}`} className={`markdown-h${level}`}>
          {parseInline(headerMatch[2], `h${idx}`)}
        </Tag>
      );
      i++;
      continue;
    }

    // 引用 > text
    if (line.trimStart().startsWith('> ')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trimStart().startsWith('> ')) {
        quoteLines.push(lines[i].trimStart().slice(2));
        i++;
      }
      elements.push(
        <blockquote key={`q${idx++}`} className="markdown-blockquote">
          {quoteLines.map((ql, qi) => (
            <Fragment key={qi}>
              {parseInline(ql, `ql${qi}`)}
              {qi < quoteLines.length - 1 && <br />}
            </Fragment>
          ))}
        </blockquote>
      );
      continue;
    }

    // 无序列表 - item
    if (line.trimStart().startsWith('- ')) {
      const items = [];
      while (i < lines.length && lines[i].trimStart().startsWith('- ')) {
        items.push(lines[i].trimStart().slice(2));
        i++;
      }
      elements.push(
        <ul key={`ul${idx++}`} className="markdown-ul">
          {items.map((item, ii) => (
            <li key={ii}>{parseInline(item, `li${ii}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // 有序列表 1. item
    if (/^\d+\.\s/.test(line.trimStart())) {
      const items = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trimStart())) {
        items.push(lines[i].trimStart().replace(/^\d+\.\s/, ''));
        i++;
      }
      elements.push(
        <ol key={`ol${idx++}`} className="markdown-ol">
          {items.map((item, ii) => (
            <li key={ii}>{parseInline(item, `oli${ii}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // 表格 — 以 | 开头，收集连续行
    if (line.trimStart().startsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].trimStart().startsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      const table = parseTableLines(tableLines);
      if (table) {
        elements.push(table);
      } else {
        // 不是合法表格，当作普通文本
        tableLines.forEach((tl, ti) => {
          elements.push(
            <p key={`p${idx++}`} className="markdown-p">
              {parseInline(tl, `np${ti}`)}
            </p>
          );
        });
      }
      continue;
    }

    // 普通段落
    const paraLines = [];
    while (i < lines.length && lines[i].trim() !== '') {
      // 如果遇到下一个块级元素开头则停止
      const nextLine = lines[i];
      if (/^#{1,4}\s/.test(nextLine) || /^-{3,}$/.test(nextLine)
        || nextLine.trimStart().startsWith('> ')
        || nextLine.trimStart().startsWith('- ')
        || /^\d+\.\s/.test(nextLine.trimStart())) {
        break;
      }
      // 表格也在段落里断开
      if (nextLine.trimStart().startsWith('|')) break;
      paraLines.push(lines[i]);
      i++;
    }

    if (paraLines.length > 0) {
      elements.push(
        <p key={`p${idx++}`} className="markdown-p">
          {paraLines.map((pl, pi) => (
            <Fragment key={pi}>
              {parseInline(pl, `pl${pi}`)}
              {pi < paraLines.length - 1 && <br />}
            </Fragment>
          ))}
        </p>
      );
    } else {
      i++;
    }
  }

  return <div className="markdown-body">{elements}</div>;
}
