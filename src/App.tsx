import { useMemo, useState } from 'react';
import MapView, { type MapStop } from './MapView';
import { TripProvider, useTrip, uid, type Expense } from './store';
import {
  DAYS, PLACES, PACKAGES, KIND_ICON, eur, kc, FX,
  dayTotal, budgetByCat, grandTotal, costFor, itemActive, CAT_LABEL,
  type Day,
} from './trip';

type Tab = 'plan' | 'budget' | 'expenses';

function App() {
  return <TripProvider><Shell /></TripProvider>;
}

function Shell() {
  const { s, set, exportJson } = useTrip();
  const [tab, setTab] = useState<Tab>('plan');
  const total = grandTotal(s.packageId);

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <span className="logo">🇮🇹</span>
          <div>
            <h1>Italian Riviera</h1>
            <span className="sub">August 2026 · 2 couples · 10 days</span>
          </div>
        </div>
        <div className="pkgswitch">
          {PACKAGES.map((p) => (
            <button key={p.id} className={'pkgbtn' + (s.packageId === p.id ? ' on' : '')}
              style={s.packageId === p.id ? { background: p.color } : {}}
              onClick={() => set({ packageId: p.id })}>
              {p.name}
              <small>{kc(grandTotal(p.id) / 4)}/pp</small>
            </button>
          ))}
        </div>
        <div className="totalbox">
          <b>{kc(total)}</b>
          <span>{eur(total)} · {kc(total / 4)}/person</span>
        </div>
      </header>

      <nav className="tabs">
        <button className={tab === 'plan' ? 'on' : ''} onClick={() => setTab('plan')}>🗺️ Plan &amp; Map</button>
        <button className={tab === 'budget' ? 'on' : ''} onClick={() => setTab('budget')}>💶 Budget</button>
        <button className={tab === 'expenses' ? 'on' : ''} onClick={() => setTab('expenses')}>🧾 Expenses</button>
        <button className="ghost" onClick={exportJson} title="Download a backup">⬇︎ Backup</button>
      </nav>

      {tab === 'plan' && <Plan />}
      {tab === 'budget' && <Budget />}
      {tab === 'expenses' && <Expenses />}
    </div>
  );
}

/* ---------------- PLAN + MAP ---------------- */
function Plan() {
  const { s } = useTrip();
  const [focus, setFocus] = useState<string>('all'); // dayId or 'all'

  const stops: MapStop[] = useMemo(() => {
    if (focus === 'all') {
      return ['prague', 'innsbruck', 'levanto', 'chiavari', 'prague']
        .map((id, i) => ({ coord: PLACES[id].coord, name: PLACES[id].name, label: String(i + 1) }));
    }
    const day = DAYS.find((d) => d.id === focus)!;
    const base: MapStop[] = day.route.map((id, i) => ({ coord: PLACES[id].coord, name: PLACES[id].name, label: String(i + 1) }));
    const custom = s.customPlaces.filter((c) => c.dayId === day.id)
      .map((c) => ({ coord: c.coord, name: c.name, label: '★', custom: true }));
    return [...base, ...custom];
  }, [focus, s.customPlaces]);

  const mode = focus === 'all' ? 'car' : DAYS.find((d) => d.id === focus)!.travelMode;
  const fday = focus === 'all' ? null : DAYS.find((d) => d.id === focus)!;

  return (
    <div className="plan">
      <div className="itin">
        <div className="dayfilter">
          <button className={focus === 'all' ? 'on' : ''} onClick={() => setFocus('all')}>Overview</button>
          {DAYS.map((d) => (
            <button key={d.id} className={focus === d.id ? 'on' : ''} onClick={() => setFocus(d.id)}>D{d.n}</button>
          ))}
        </div>
        {DAYS.map((d) => <DayCard key={d.id} day={d} focused={focus === d.id} onFocus={() => setFocus(d.id)} />)}
      </div>
      <div className="mapcol">
        <div className="mapwrap"><MapView stops={stops} mode={mode} /></div>
        <div className="maplegend">
          {!fday ? 'Full route: Prague → Levanto → Chiavari → home'
            : <>Day {fday.n} · {fday.title} · <b>{mode === 'car' || mode === 'mixed' ? '🚗 by car' : mode === 'train' ? '🚆 by train' : '🚶 on foot'}</b></>}
        </div>
      </div>
    </div>
  );
}

function DayCard({ day, focused, onFocus }: { day: Day; focused: boolean; onFocus: () => void }) {
  const { s, toggleDone, addPlace, removePlace } = useTrip();
  const p = s.packageId;
  const items = day.items.filter((i) => itemActive(i, p));
  const myPlaces = s.customPlaces.filter((c) => c.dayId === day.id);
  const [adding, setAdding] = useState(false);

  return (
    <div className={'day' + (focused ? ' focused' : '')} onClick={onFocus}>
      <div className="dayhead">
        <span className="daynum">{day.n}</span>
        <div>
          <h3>{day.title}</h3>
          <span className="daytag">{day.date} · {day.tag}</span>
        </div>
        <span className="daycost">{kc(dayTotal(day, p))}</span>
      </div>
      <ul className="items">
        {items.map((i) => (
          <li key={i.id} className={s.done[i.id] ? 'done' : ''}>
            <button className="chk" onClick={(e) => { e.stopPropagation(); toggleDone(i.id); }}>{s.done[i.id] ? '✓' : ''}</button>
            <span className="ki">{KIND_ICON[i.kind]}</span>
            <span className="it">
              <b>{i.title}</b>
              {i.note && <em>{i.note}</em>}
            </span>
            {costFor(i.cost, p) > 0 && <span className="ic">{kc(costFor(i.cost, p))}</span>}
          </li>
        ))}
        {myPlaces.map((c) => (
          <li key={c.id} className="mine">
            <span className="chk">★</span>
            <span className="ki">📍</span>
            <span className="it"><b>{c.name}</b><em>your pin</em></span>
            <button className="rm" onClick={(e) => { e.stopPropagation(); removePlace(c.id); }}>✕</button>
          </li>
        ))}
      </ul>
      {adding
        ? <AddPlace dayId={day.id} onDone={() => setAdding(false)} onAdd={addPlace} />
        : <button className="addbtn" onClick={(e) => { e.stopPropagation(); setAdding(true); }}>+ Add a place to this day</button>}
    </div>
  );
}

function AddPlace({ dayId, onDone, onAdd }: { dayId: string; onDone: () => void; onAdd: (p: { id: string; name: string; coord: [number, number]; dayId: string }) => void }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<{ name: string; coord: [number, number] }[]>([]);
  const [loading, setLoading] = useState(false);
  async function search() {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(q)}`);
      const j = await r.json();
      setResults(j.map((x: { display_name: string; lat: string; lon: string }) => ({
        name: x.display_name.split(',').slice(0, 2).join(','), coord: [parseFloat(x.lat), parseFloat(x.lon)] as [number, number],
      })));
    } finally { setLoading(false); }
  }
  return (
    <div className="addbox" onClick={(e) => e.stopPropagation()}>
      <div className="addrow">
        <input placeholder="Search a place (e.g. Spiaggia di Framura)" value={q}
          onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && search()} />
        <button onClick={search}>{loading ? '…' : 'Find'}</button>
        <button className="ghost" onClick={onDone}>Cancel</button>
      </div>
      {results.map((r, i) => (
        <button key={i} className="result" onClick={() => { onAdd({ id: uid(), name: r.name, coord: r.coord, dayId }); onDone(); }}>
          📍 {r.name}
        </button>
      ))}
    </div>
  );
}

/* ---------------- BUDGET ---------------- */
function Budget() {
  const { s, set } = useTrip();
  const p = s.packageId;
  const cats = budgetByCat(p);
  const total = grandTotal(p);
  const order = ['sleep', 'fuel', 'toll', 'eat', 'activity'];

  return (
    <div className="pane">
      <h2>Budget</h2>
      <p className="lead">Switch the package and watch the plan, the day costs and this budget all change. Everything is for the group of 4, shown in CZK (EUR in brackets), FX 1 € = {FX} Kč.</p>
      <div className="pkgcards">
        {PACKAGES.map((pk) => {
          const t = grandTotal(pk.id);
          return (
            <button key={pk.id} className={'pkgcard' + (p === pk.id ? ' on' : '')} onClick={() => set({ packageId: pk.id })}
              style={p === pk.id ? { borderColor: pk.color } : {}}>
              <div className="pkname" style={{ color: pk.color }}>{pk.name}</div>
              <div className="pkprice">{kc(t / 4)}<span>/person</span></div>
              <div className="pktot">{kc(t)} total · {eur(t)}</div>
              <p>{pk.blurb}</p>
            </button>
          );
        })}
      </div>

      <h3>Where the money goes</h3>
      <table className="tbl">
        <tbody>
          {order.filter((c) => cats[c]).map((c) => (
            <tr key={c}><td>{CAT_LABEL[c]}</td><td className="r">{kc(cats[c])}</td><td className="r dim">{eur(cats[c])}</td></tr>
          ))}
          <tr className="tot"><td>Total</td><td className="r">{kc(total)}</td><td className="r dim">{eur(total)}</td></tr>
          <tr className="tot"><td>Per person</td><td className="r">{kc(total / 4)}</td><td className="r dim">{eur(total / 4)}</td></tr>
        </tbody>
      </table>

      <h3>Cost per day</h3>
      <table className="tbl">
        <tbody>
          {DAYS.map((d) => (
            <tr key={d.id}><td><b>Day {d.n}</b> · {d.title}</td><td className="r">{kc(dayTotal(d, p))}</td><td className="r dim">{eur(dayTotal(d, p))}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- EXPENSES ---------------- */
function Expenses() {
  const { s, addExpense, removeExpense, setTraveler } = useTrip();
  const T = s.travelers;
  const [desc, setDesc] = useState('');
  const [amt, setAmt] = useState('');
  const [paidBy, setPaidBy] = useState(0);
  const [shared, setShared] = useState<number[]>([0, 1, 2, 3]);

  const balances = useMemo(() => computeBalances(s.expenses, T.length), [s.expenses, T.length]);
  const settle = useMemo(() => settleUp(balances), [balances]);
  const totalSpent = s.expenses.reduce((a, e) => a + e.amountEUR, 0);

  function add() {
    const a = parseFloat(amt);
    if (!desc.trim() || !a || !shared.length) return;
    const e: Expense = { id: uid(), desc, amountEUR: a, paidBy, sharedBy: shared, cat: 'misc', when: '' };
    addExpense(e);
    setDesc(''); setAmt('');
  }

  return (
    <div className="pane">
      <h2>Expenses</h2>
      <p className="lead">Log who paid for what on the road. It splits per person and tells you who owes whom at the end. Amounts in EUR.</p>

      <div className="travelers">
        {T.map((name, i) => (
          <input key={i} value={name} onChange={(e) => setTraveler(i, e.target.value)} />
        ))}
      </div>

      <div className="expform">
        <input placeholder="What for? (e.g. fuel, dinner, villa)" value={desc} onChange={(e) => setDesc(e.target.value)} />
        <input type="number" placeholder="€" value={amt} onChange={(e) => setAmt(e.target.value)} style={{ maxWidth: 90 }} />
        <select value={paidBy} onChange={(e) => setPaidBy(Number(e.target.value))}>
          {T.map((n, i) => <option key={i} value={i}>paid by {n}</option>)}
        </select>
        <div className="sharechips">
          {T.map((n, i) => (
            <button key={i} className={shared.includes(i) ? 'chip on' : 'chip'}
              onClick={() => setShared((s2) => s2.includes(i) ? s2.filter((x) => x !== i) : [...s2, i])}>{n}</button>
          ))}
        </div>
        <button className="primary" onClick={add}>Add</button>
      </div>

      <div className="balgrid">
        {T.map((n, i) => (
          <div key={i} className="balcard">
            <span>{n}</span>
            <b className={balances[i] >= 0 ? 'pos' : 'neg'}>
              {balances[i] >= 0 ? 'gets back ' : 'owes '}{kc(Math.abs(balances[i]))}
            </b>
          </div>
        ))}
      </div>

      {settle.length > 0 && (
        <div className="settle">
          <h3>Settle up</h3>
          {settle.map((x, i) => (
            <div key={i} className="settlerow">{T[x.from]} → {T[x.to]} <b>{kc(x.amt)}</b> <span className="dim">{eur(x.amt)}</span></div>
          ))}
        </div>
      )}

      <h3>Logged ({eur(totalSpent)} · {kc(totalSpent)})</h3>
      {s.expenses.length === 0 && <p className="dim">Nothing logged yet.</p>}
      <ul className="explist">
        {s.expenses.map((e) => (
          <li key={e.id}>
            <span className="it"><b>{e.desc}</b><em>{T[e.paidBy]} paid · split {e.sharedBy.length} ways</em></span>
            <span className="ec">{eur(e.amountEUR)} <small>{kc(e.amountEUR)}</small></span>
            <button className="rm" onClick={() => removeExpense(e.id)}>✕</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function computeBalances(expenses: Expense[], n: number): number[] {
  const bal = new Array(n).fill(0);
  for (const e of expenses) {
    bal[e.paidBy] += e.amountEUR;
    const share = e.amountEUR / e.sharedBy.length;
    for (const i of e.sharedBy) bal[i] -= share;
  }
  return bal;
}
function settleUp(bal: number[]): { from: number; to: number; amt: number }[] {
  const b = bal.map((x, i) => ({ i, x }));
  const out: { from: number; to: number; amt: number }[] = [];
  const debt = b.filter((x) => x.x < -0.01).sort((a, c) => a.x - c.x);
  const cred = b.filter((x) => x.x > 0.01).sort((a, c) => c.x - a.x);
  let di = 0, ci = 0;
  while (di < debt.length && ci < cred.length) {
    const amt = Math.min(-debt[di].x, cred[ci].x);
    out.push({ from: debt[di].i, to: cred[ci].i, amt });
    debt[di].x += amt; cred[ci].x -= amt;
    if (Math.abs(debt[di].x) < 0.01) di++;
    if (cred[ci].x < 0.01) ci++;
  }
  return out;
}

export default App;
