import { useState } from "react";
import "./App.css";

export default function App() {
  // Form state
  const [age, setAge] = useState("");
  const [city, setCity] = useState("");
  const [slab, setSlab] = useState("");
  const [customIncome, setCustomIncome] = useState("");

  // Result state
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Map income slabs -> assumed monthly income (GBP, but just numbers)
  const INCOME_SLABS = [
    { id: "u1k", label: "Under £1,000 / mo", assumed: 800 },
    { id: "1-2k", label: "£1,000 – £2,000 / mo", assumed: 1500 },
    { id: "2-3k", label: "£2,000 – £3,000 / mo", assumed: 2500 },
    { id: "3-5k", label: "£3,000 – £5,000 / mo", assumed: 4000 },
    { id: "o5k", label: "Over £5,000 / mo", assumed: 6000 },
    { id: "custom", label: "Enter exact monthly income", assumed: null },
  ];

  // 50 / 30 / 20 rule
  const PCT = { needs: 0.5, wants: 0.3, invest: 0.2 };

  const formatMoney = (n) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
      isNaN(n) ? 0 : n
    );

  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // Basic validation
    const ageNum = Number(age);
    if (!age || isNaN(ageNum) || ageNum < 16 || ageNum > 100) {
      setError("Please enter a valid age (16–100).");
      return;
    }
    if (!city.trim()) {
      setError("Please enter your city.");
      return;
    }
    if (!slab) {
      setError("Please choose an income slab (or custom).");
      return;
    }

    // Decide monthly income
    let monthlyIncome = 0;
    if (slab === "custom") {
      const ci = Number(customIncome);
      if (!ci || ci <= 0) {
        setError("Please enter a valid monthly income.");
        return;
      }
      monthlyIncome = ci;
    } else {
      const chosen = INCOME_SLABS.find((s) => s.id === slab);
      monthlyIncome = chosen?.assumed ?? 0;
    }

    // Compute 50:30:20
    const needs = monthlyIncome * PCT.needs;
    const wants = monthlyIncome * PCT.wants;
    const invest = monthlyIncome * PCT.invest;

    setResult({
      age: ageNum,
      city: city.trim(),
      monthlyIncome,
      needs,
      wants,
      invest,
    });
  }

  const percent = (part, total) => (total > 0 ? Math.round((part / total) * 100) : 0);

  return (
    <div className="wrapper">
      <header>
        <h1>Budget Buddy</h1>
        <p className="subtitle">Simple 50 / 30 / 20 budgeting based on your details</p>
      </header>

      <main className="grid">
        {/* Form */}
        <section className="card">
          <h2>Your Details</h2>
          <form onSubmit={handleSubmit} className="form">
            <label>
              Age
              <input
                type="number"
                min="16"
                max="100"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g., 22"
                required
              />
            </label>

            <label>
              City
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., London"
                required
              />
            </label>

            <label>
              Income Slab (Monthly)
              <select value={slab} onChange={(e) => setSlab(e.target.value)} required>
                <option value="">Select a slab…</option>
                {INCOME_SLABS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>

            {slab === "custom" && (
              <label>
                Exact Monthly Income
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={customIncome}
                  onChange={(e) => setCustomIncome(e.target.value)}
                  placeholder="e.g., 2400"
                  required
                />
              </label>
            )}

            {error && <p className="error">{error}</p>}

            <button type="submit" className="primary">Calculate 50 / 30 / 20</button>
          </form>
        </section>

        {/* Results */}
        <section className="card">
          <h2>Breakdown</h2>
          {!result ? (
            <p className="muted">Fill the form and hit calculate to see your plan.</p>
          ) : (
            <>
              <div className="summary">
                <div>
                  <div className="muted">City</div>
                  <strong>{result.city}</strong>
                </div>
                <div>
                  <div className="muted">Age</div>
                  <strong>{result.age}</strong>
                </div>
                <div>
                  <div className="muted">Monthly Income</div>
                  <strong>{formatMoney(result.monthlyIncome)}</strong>
                </div>
              </div>

              <div className="bars">
                <Bar
                  label="Needs (50%)"
                  amount={result.needs}
                  total={result.monthlyIncome}
                  color="#4F46E5"
                  formatMoney={formatMoney}
                />
                <Bar
                  label="Wants (30%)"
                  amount={result.wants}
                  total={result.monthlyIncome}
                  color="#10B981"
                  formatMoney={formatMoney}
                />
                <Bar
                  label="Investments (20%)"
                  amount={result.invest}
                  total={result.monthlyIncome}
                  color="#F59E0B"
                  formatMoney={formatMoney}
                />
              </div>

              <div className="totals">
                <div><span>Needs:</span> <strong>{formatMoney(result.needs)}</strong> <em>({percent(result.needs, result.monthlyIncome)}%)</em></div>
                <div><span>Wants:</span> <strong>{formatMoney(result.wants)}</strong> <em>({percent(result.wants, result.monthlyIncome)}%)</em></div>
                <div><span>Investments:</span> <strong>{formatMoney(result.invest)}</strong> <em>({percent(result.invest, result.monthlyIncome)}%)</em></div>
              </div>
            </>
          )}
        </section>
      </main>

      <footer className="muted small">
        Logic: 50% Needs · 30% Wants · 20% Investments — using the midpoint of your selected income slab
        (or your exact amount if you chose custom). Tweak the percentages in code if you like.
      </footer>
    </div>
  );
}

/** Single progress bar row */
function Bar({ label, amount, total, color, formatMoney }) {
  const pct = total > 0 ? (amount / total) * 100 : 0;
  return (
    <div className="barRow">
      <div className="barHeader">
        <span>{label}</span>
        <span className="barValue">{formatMoney(amount)}</span>
      </div>
      <div className="barTrack" aria-label={`${label} ${pct.toFixed(0)}%`}>
        <div className="barFill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}
