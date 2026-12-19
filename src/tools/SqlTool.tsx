import { useState } from 'react';

const SAMPLE_SQL = `select u.id, u.name, count(o.id) as total_orders, sum(o.amount) as revenue from users u left join orders o on o.user_id = u.id where u.active = 1 and o.created_at >= '2026-01-01' group by u.id, u.name having count(o.id) > 2 order by revenue desc limit 20;`;

const CLAUSES = ['SELECT', 'FROM', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'FULL JOIN', 'JOIN', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'OFFSET', 'UNION ALL', 'UNION', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM'];

function formatSql(sql: string): string {
  let s = sql.replace(/\s+/g, ' ').trim();
  for (const kw of ['select', 'from', 'where', 'and', 'or', 'as', 'on', 'in', 'not', 'null', 'is', 'left', 'right', 'inner', 'outer', 'full', 'join', 'group', 'by', 'having', 'order', 'desc', 'asc', 'limit', 'offset', 'union', 'all', 'distinct', 'insert', 'into', 'values', 'update', 'set', 'delete', 'count', 'sum', 'avg', 'min', 'max']) {
    s = s.replace(new RegExp(`\\b${kw}\\b`, 'gi'), kw.toUpperCase());
  }
  for (const cl of CLAUSES) {
    s = s.replace(new RegExp(`\\s+${cl}\\b`, 'g'), `\n${cl}`);
  }
  s = s.replace(/,\s*/g, ',\n  ').replace(/\s+AND\s+/g, '\n  AND ').replace(/\s+OR\s+/g, '\n  OR ');
  return s;
}

export default function SqlTool() {
  const [input, setInput] = useState(SAMPLE_SQL);
  const [output, setOutput] = useState(() => formatSql(SAMPLE_SQL));

  return (
    <>
      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={() => setOutput(formatSql(input))}>Format SQL</button>
        <button type="button" className="btn" onClick={() => setOutput(input.replace(/\s+/g, ' ').trim())}>Minify SQL</button>
        <button type="button" className="btn" onClick={() => void navigator.clipboard.writeText(output)}>Copy Output</button>
      </div>
      <div className="split-2">
        <div className="field"><label>Input SQL</label><textarea className="code-area" spellCheck={false} value={input} onChange={(e) => setInput(e.target.value)} /></div>
        <div className="field"><label>Formatted SQL</label><textarea className="code-area" spellCheck={false} readOnly value={output} /></div>
      </div>
    </>
  );
}
