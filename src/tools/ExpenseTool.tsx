import { useEffect, useMemo, useState } from 'react';

interface Entry {
  id: string;
  date: string;
  type: 'expense' | 'income';
  category: string;
  note: string;
  amount: number;
}

const KEY = 'mwu:expenses';
const CATS = ['Food', 'Transport', 'Housing', 'Utilities', 'Tech', 'Health', 'Salary', 'Freelance', 'Other'];

export default function ExpenseTool() {
  const [entries, setEntries] = useState<Entry[]>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [category, setCategory] = useState('Food');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(entries));
    } catch {}
  }, [entries]);

  const totals = useMemo(() => {
    let inc = 0;
    let exp = 0;
    for (const e of entries) {
      if (e.type === 'income') inc += e.amount;
      else exp += e.amount;
    }
    return { inc, exp, bal: inc - exp };
  }, [entries]);

  const add = () => {
    const val = Number(amount);
    if (!Number.isFinite(val) || val <= 0) return;
    setEntries((prev) => [{ id: crypto.randomUUID(), date, type, category, note: note.trim() || category, amount: val }, ...prev]);
    setAmount('');
    setNote('');
  };

  const exportCsv = () => {
    const lines = ['date,type,category,note,amount', ...entries.map((e) => `${e.date},${e.type},${e.category},"${e.note.replace(/"/g, '""')}",${e.amount}`)];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = 'expenses.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  return (
    <>
      <div className="stat-row">
        <div className="stat-card"><div className="stat-label">Income</div><div className="stat-val" style={{ color: 'var(--ok)' }}>+{totals.inc.toLocaleString()}</div></div>
        <div className="stat-card"><div className="stat-label">Expenses</div><div className="stat-val" style={{ color: 'var(--crit)' }}>-{totals.exp.toLocaleString()}</div></div>
        <div className="stat-card"><div className="stat-label">Balance</div><div className="stat-val">{totals.bal.toLocaleString()}</div></div>
      </div>

      <div className="field-grid">
        <div className="field"><label>Date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
        <div className="field">
          <label>Type</label>
          <select value={type} onChange={(e) => setType(e.target.value as 'expense' | 'income')}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>
        <div className="field">
          <label>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="field"><label>Amount</label><input type="number" min={0} step="any" placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
        <div className="field"><label>Note</label><input placeholder="Coffee, lunch, rent..." value={note} onChange={(e) => setNote(e.target.value)} /></div>
      </div>

      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={add}>Add Entry</button>
        <button type="button" className="btn" disabled={!entries.length} onClick={exportCsv}>Export CSV</button>
        <button type="button" className="btn btn-danger" disabled={!entries.length} onClick={() => setEntries([])}>Clear All</button>
      </div>

      {entries.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Note</th><th>Amount</th><th></th></tr></thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id}>
                  <td>{e.date}</td>
                  <td style={{ color: e.type === 'income' ? 'var(--ok)' : 'var(--crit)', fontWeight: 700 }}>{e.type}</td>
                  <td>{e.category}</td>
                  <td>{e.note}</td>
                  <td><code>{e.type === 'income' ? '+' : '-'}{e.amount.toLocaleString()}</code></td>
                  <td><button type="button" className="btn" onClick={() => setEntries((p) => p.filter((x) => x.id !== e.id))}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
