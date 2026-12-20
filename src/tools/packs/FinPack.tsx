import { useMemo, useState } from 'react';

function CompoundTool() {
  const [principal, setPrincipal] = useState(10000);
  const [monthly, setMonthly] = useState(500);
  const [rate, setRate] = useState(8);
  const [years, setYears] = useState(15);

  const data = useMemo(() => {
    const r = rate / 100 / 12;
    let bal = principal;
    let contrib = principal;
    const pts: { yr: number; bal: number; contrib: number }[] = [];
    for (let y = 1; y <= years; y++) {
      for (let m = 0; m < 12; m++) { bal = bal * (1 + r) + monthly; contrib += monthly; }
      pts.push({ yr: y, bal, contrib });
    }
    return { final: bal, contrib, gain: bal - contrib, pts };
  }, [principal, monthly, rate, years]);

  return (
    <>
      <div className="toolbar">
        <label>Start ($): <input className="input" type="number" value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} style={{ width: 110 }} /></label>
        <label>Monthly ($): <input className="input" type="number" value={monthly} onChange={(e) => setMonthly(Number(e.target.value))} style={{ width: 100 }} /></label>
        <label>APR (%): <input className="input" type="number" step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} style={{ width: 80 }} /></label>
        <label>Years: <input className="input" type="number" min={1} max={50} value={years} onChange={(e) => setYears(Number(e.target.value))} style={{ width: 80 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Final Balance</div><div className="stat-val">${Math.round(data.final).toLocaleString()}</div></div>
        <div className="stat-card"><div className="stat-label">Total Contributed</div><div className="stat-val">${Math.round(data.contrib).toLocaleString()}</div></div>
        <div className="stat-card"><div className="stat-label">Compound Growth</div><div className="stat-val">${Math.round(data.gain).toLocaleString()}</div></div>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 140, marginTop: 14 }}>
        {data.pts.map((p) => (
          <div key={p.yr} title={`Year ${p.yr}: $${Math.round(p.bal).toLocaleString()}`} style={{ flex: 1, background: 'var(--accent)', borderRadius: '4px 4px 0 0', height: `${Math.max(4, (p.bal / data.final) * 100)}%` }} />
        ))}
      </div>
    </>
  );
}

function LoanTool() {
  const [amount, setAmount] = useState(250000);
  const [rate, setRate] = useState(6.2);
  const [years, setYears] = useState(30);
  const r = rate / 100 / 12;
  const n = years * 12;
  const pay = r > 0 ? (amount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : amount / n;
  const total = pay * n;

  return (
    <>
      <div className="toolbar">
        <label>Loan ($): <input className="input" type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} style={{ width: 120 }} /></label>
        <label>APR (%): <input className="input" type="number" step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} style={{ width: 85 }} /></label>
        <label>Years: <input className="input" type="number" value={years} onChange={(e) => setYears(Number(e.target.value))} style={{ width: 80 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Monthly Payment</div><div className="stat-val">${pay.toFixed(2)}</div></div>
        <div className="stat-card"><div className="stat-label">Total Interest</div><div className="stat-val">${Math.round(total - amount).toLocaleString()}</div></div>
        <div className="stat-card"><div className="stat-label">Total Paid</div><div className="stat-val">${Math.round(total).toLocaleString()}</div></div>
      </div>
    </>
  );
}

function MarginTool() {
  const [cost, setCost] = useState(40);
  const [price, setPrice] = useState(75);
  const profit = price - cost;
  const margin = price ? (profit / price) * 100 : 0;
  const markup = cost ? (profit / cost) * 100 : 0;

  return (
    <>
      <div className="toolbar">
        <label>Unit Cost ($): <input className="input" type="number" value={cost} onChange={(e) => setCost(Number(e.target.value))} style={{ width: 110 }} /></label>
        <label>Selling Price ($): <input className="input" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} style={{ width: 110 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Gross Profit</div><div className="stat-val">${profit.toFixed(2)}</div></div>
        <div className="stat-card"><div className="stat-label">Profit Margin</div><div className="stat-val">{margin.toFixed(2)}%</div></div>
        <div className="stat-card"><div className="stat-label">Markup</div><div className="stat-val">{markup.toFixed(2)}%</div></div>
      </div>
    </>
  );
}

function RateTool() {
  const [income, setIncome] = useState(90000);
  const [expenses, setExpenses] = useState(12000);
  const [tax, setTax] = useState(25);
  const [billableHrs, setBillableHrs] = useState(1200);
  const grossNeeded = (income + expenses) / (1 - tax / 100);
  const hourly = billableHrs > 0 ? grossNeeded / billableHrs : 0;

  return (
    <>
      <div className="toolbar">
        <label>Net Income Goal ($): <input className="input" type="number" value={income} onChange={(e) => setIncome(Number(e.target.value))} style={{ width: 115 }} /></label>
        <label>Annual Costs ($): <input className="input" type="number" value={expenses} onChange={(e) => setExpenses(Number(e.target.value))} style={{ width: 100 }} /></label>
        <label>Tax (%): <input className="input" type="number" value={tax} onChange={(e) => setTax(Number(e.target.value))} style={{ width: 75 }} /></label>
        <label>Billable hrs/yr: <input className="input" type="number" value={billableHrs} onChange={(e) => setBillableHrs(Number(e.target.value))} style={{ width: 90 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Min Hourly Rate</div><div className="stat-val">${hourly.toFixed(2)}/hr</div></div>
        <div className="stat-card"><div className="stat-label">Day Rate (8h)</div><div className="stat-val">${(hourly * 8).toFixed(0)}/day</div></div>
        <div className="stat-card"><div className="stat-label">Gross Revenue Needed</div><div className="stat-val">${Math.round(grossNeeded).toLocaleString()}</div></div>
      </div>
    </>
  );
}

function SplitTool() {
  const [rows, setRows] = useState([{ name: 'Alice', paid: 120 }, { name: 'Bob', paid: 45 }, { name: 'Charlie', paid: 15 }]);
  const total = rows.reduce((s, r) => s + r.paid, 0);
  const share = rows.length ? total / rows.length : 0;

  return (
    <>
      <div className="toolbar">
        <button className="btn" onClick={() => setRows([...rows, { name: `Person ${rows.length + 1}`, paid: 0 }])}>+ Add Person</button>
        <strong>Total: ${total.toFixed(2)} · Fair Share: ${share.toFixed(2)} / person</strong>
      </div>
      <div style={{ marginTop: 10 }}>
        {rows.map((r, i) => {
          const bal = r.paid - share;
          return (
            <div key={i} className="toolbar" style={{ marginBottom: 8 }}>
              <input className="input" value={r.name} onChange={(e) => { const n = [...rows]; n[i].name = e.target.value; setRows(n); }} />
              <input className="input" type="number" style={{ width: 110 }} value={r.paid} onChange={(e) => { const n = [...rows]; n[i].paid = Number(e.target.value); setRows(n); }} />
              <span className="slug-pill" style={{ background: bal >= 0 ? '#dcfce7' : '#fee2e2', color: bal >= 0 ? '#166534' : '#991b1b' }}>
                {bal >= 0 ? `Gets back $${bal.toFixed(2)}` : `Owes $${Math.abs(bal).toFixed(2)}`}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}

function RoiTool() {
  const [init, setInit] = useState(5000);
  const [finalVal, setFinalVal] = useState(9200);
  const [years, setYears] = useState(3);
  const roi = init ? ((finalVal - init) / init) * 100 : 0;
  const cagr = init > 0 && years > 0 ? (Math.pow(finalVal / init, 1 / years) - 1) * 100 : 0;

  return (
    <>
      <div className="toolbar">
        <label>Invested ($): <input className="input" type="number" value={init} onChange={(e) => setInit(Number(e.target.value))} style={{ width: 110 }} /></label>
        <label>Returned ($): <input className="input" type="number" value={finalVal} onChange={(e) => setFinalVal(Number(e.target.value))} style={{ width: 110 }} /></label>
        <label>Years: <input className="input" type="number" step={0.5} value={years} onChange={(e) => setYears(Number(e.target.value))} style={{ width: 85 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Net Gain</div><div className="stat-val">${(finalVal - init).toLocaleString()}</div></div>
        <div className="stat-card"><div className="stat-label">Total ROI</div><div className="stat-val">{roi.toFixed(2)}%</div></div>
        <div className="stat-card"><div className="stat-label">Annualized CAGR</div><div className="stat-val">{cagr.toFixed(2)}%</div></div>
      </div>
    </>
  );
}

function SalaryTool() {
  const [hourly, setHourly] = useState(35);
  const [hrsWeek, setHrsWeek] = useState(40);
  const annual = hourly * hrsWeek * 52;
  return (
    <>
      <div className="toolbar">
        <label>Hourly ($): <input className="input" type="number" value={hourly} onChange={(e) => setHourly(Number(e.target.value))} style={{ width: 110 }} /></label>
        <label>Hours/Week: <input className="input" type="number" value={hrsWeek} onChange={(e) => setHrsWeek(Number(e.target.value))} style={{ width: 90 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Daily</div><div className="stat-val">${(hourly * (hrsWeek / 5)).toFixed(2)}</div></div>
        <div className="stat-card"><div className="stat-label">Weekly</div><div className="stat-val">${(hourly * hrsWeek).toFixed(0)}</div></div>
        <div className="stat-card"><div className="stat-label">Monthly</div><div className="stat-val">${(annual / 12).toFixed(0)}</div></div>
        <div className="stat-card"><div className="stat-label">Annual</div><div className="stat-val">${annual.toLocaleString()}</div></div>
      </div>
    </>
  );
}

function VatTool() {
  const [amt, setAmt] = useState(100);
  const [rate, setRate] = useState(10);
  const added = amt * (1 + rate / 100);
  const net = amt / (1 + rate / 100);
  return (
    <>
      <div className="toolbar">
        <label>Amount: <input className="input" type="number" value={amt} onChange={(e) => setAmt(Number(e.target.value))} style={{ width: 120 }} /></label>
        <label>VAT / Tax (%): <input className="input" type="number" value={rate} onChange={(e) => setRate(Number(e.target.value))} style={{ width: 90 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Add VAT (+{rate}%)</div><div className="stat-val">{added.toFixed(2)}</div></div>
        <div className="stat-card"><div className="stat-label">Reverse VAT (Net)</div><div className="stat-val">{net.toFixed(2)}</div></div>
        <div className="stat-card"><div className="stat-label">Tax Included</div><div className="stat-val">{(amt - net).toFixed(2)}</div></div>
      </div>
    </>
  );
}

function DiscountTool() {
  const [price, setPrice] = useState(120);
  const [d1, setD1] = useState(20);
  const [d2, setD2] = useState(10);
  const finalP = price * (1 - d1 / 100) * (1 - d2 / 100);
  const eff = price ? ((price - finalP) / price) * 100 : 0;
  return (
    <>
      <div className="toolbar">
        <label>Original Price ($): <input className="input" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} style={{ width: 110 }} /></label>
        <label>Discount 1 (%): <input className="input" type="number" value={d1} onChange={(e) => setD1(Number(e.target.value))} style={{ width: 85 }} /></label>
        <label>Extra Discount (%): <input className="input" type="number" value={d2} onChange={(e) => setD2(Number(e.target.value))} style={{ width: 85 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Final Price</div><div className="stat-val">${finalP.toFixed(2)}</div></div>
        <div className="stat-card"><div className="stat-label">You Save</div><div className="stat-val">${(price - finalP).toFixed(2)}</div></div>
        <div className="stat-card"><div className="stat-label">Effective Off</div><div className="stat-val">{eff.toFixed(1)}%</div></div>
      </div>
    </>
  );
}

function SubTool() {
  const [subs, setSubs] = useState<{ name: string; price: number }[]>(() => {
    try { return JSON.parse(localStorage.getItem('mwu_subs') || 'null') || [{ name: 'Cloud Storage', price: 9.99 }, { name: 'Music', price: 10.99 }]; }
    catch { return [{ name: 'Cloud Storage', price: 9.99 }]; }
  });
  const save = (next: { name: string; price: number }[]) => { setSubs(next); localStorage.setItem('mwu_subs', JSON.stringify(next)); };
  const monthly = subs.reduce((s, x) => s + x.price, 0);

  return (
    <>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={() => save([...subs, { name: 'New Subscription', price: 12 }])}>+ Add Subscription</button>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Monthly Burn</div><div className="stat-val">${monthly.toFixed(2)}</div></div>
        <div className="stat-card"><div className="stat-label">Annual Burn</div><div className="stat-val">${(monthly * 12).toFixed(2)}</div></div>
      </div>
      <div style={{ marginTop: 12 }}>
        {subs.map((s, i) => (
          <div key={i} className="toolbar" style={{ marginBottom: 8 }}>
            <input className="input" style={{ flex: 1 }} value={s.name} onChange={(e) => { const n = [...subs]; n[i].name = e.target.value; save(n); }} />
            <input className="input" style={{ width: 100 }} type="number" step={0.01} value={s.price} onChange={(e) => { const n = [...subs]; n[i].price = Number(e.target.value); save(n); }} />
            <button className="btn btn-sm" onClick={() => save(subs.filter((_, idx) => idx !== i))}>×</button>
          </div>
        ))}
      </div>
    </>
  );
}

export default function FinPack({ slug }: { slug: string }) {
  switch (slug) {
    case 'compound': return <CompoundTool />;
    case 'loan': return <LoanTool />;
    case 'margin': return <MarginTool />;
    case 'rate': return <RateTool />;
    case 'split': return <SplitTool />;
    case 'roi': return <RoiTool />;
    case 'salary': return <SalaryTool />;
    case 'vat': return <VatTool />;
    case 'discount': return <DiscountTool />;
    case 'sub': return <SubTool />;
    default: return <p className="status-msg">Tool not found.</p>;
  }
}
