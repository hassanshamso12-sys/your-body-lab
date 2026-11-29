import { useState } from 'react';
import { Plus, Ruler, Scale, Trash2, TrendingDown, TrendingUp } from 'lucide-react';
import { formatISODate } from '../data/initialState';
import type { MeasurementEntry } from '../types';

interface BodyMetricsProps {
  measurements: MeasurementEntry[];
  onAddMeasurement: (entry: MeasurementEntry) => void;
  onDeleteMeasurement: (id: string) => void;
}

type MetricKey = 'weightKg' | 'bodyFatPct' | 'waistCm' | 'chestCm' | 'armsCm' | 'thighsCm';

const METRIC_META: Record<MetricKey, { label: string; unit: string; color: string }> = {
  weightKg: { label: 'Body Weight', unit: 'kg', color: '#22d3ee' },
  bodyFatPct: { label: 'Body Fat', unit: '%', color: '#f59e0b' },
  waistCm: { label: 'Waist', unit: 'cm', color: '#10b981' },
  chestCm: { label: 'Chest', unit: 'cm', color: '#8b5cf6' },
  armsCm: { label: 'Arms', unit: 'cm', color: '#ec4899' },
  thighsCm: { label: 'Thighs', unit: 'cm', color: '#38bdf8' },
};

export function BodyMetrics({
  measurements,
  onAddMeasurement,
  onDeleteMeasurement,
}: BodyMetricsProps) {
  const sorted = [...measurements].sort((a, b) => a.date.localeCompare(b.date));
  const latest = sorted[sorted.length - 1];
  const first = sorted[0];

  const [selectedMetric, setSelectedMetric] = useState<MetricKey>('weightKg');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    date: formatISODate(0),
    weightKg: latest ? latest.weightKg : 77,
    bodyFatPct: latest ? latest.bodyFatPct : 15,
    chestCm: latest ? latest.chestCm : 102,
    waistCm: latest ? latest.waistCm : 81,
    hipsCm: latest ? latest.hipsCm : 96,
    armsCm: latest ? latest.armsCm : 37,
    thighsCm: latest ? latest.thighsCm : 58,
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddMeasurement({
      id: `m-${Date.now()}`,
      date: form.date,
      weightKg: Number(form.weightKg),
      bodyFatPct: Number(form.bodyFatPct),
      chestCm: Number(form.chestCm),
      waistCm: Number(form.waistCm),
      hipsCm: Number(form.hipsCm),
      armsCm: Number(form.armsCm),
      thighsCm: Number(form.thighsCm),
      notes: form.notes.trim() || undefined,
    });
    setShowForm(false);
    setForm((prev) => ({ ...prev, notes: '' }));
  };

  const weightDelta = latest && first ? +(latest.weightKg - first.weightKg).toFixed(1) : 0;
  const bfDelta = latest && first ? +(latest.bodyFatPct - first.bodyFatPct).toFixed(1) : 0;
  const leanMass = latest ? +(latest.weightKg * (1 - latest.bodyFatPct / 100)).toFixed(1) : 0;
  const waistHipRatio = latest && latest.hipsCm > 0 ? +(latest.waistCm / latest.hipsCm).toFixed(2) : 0;

  // Chart calculations
  const values = sorted.map((m) => m[selectedMetric]);
  const minVal = values.length ? Math.min(...values) : 0;
  const maxVal = values.length ? Math.max(...values) : 100;
  const pad = Math.max(0.5, (maxVal - minVal) * 0.25);
  const yMin = minVal - pad;
  const yMax = maxVal + pad;

  const chartW = 680;
  const chartH = 220;
  const padL = 44;
  const padR = 20;
  const padT = 18;
  const padB = 32;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const points = sorted.map((entry, idx) => {
    const x =
      sorted.length === 1
        ? padL + innerW / 2
        : padL + (idx / (sorted.length - 1)) * innerW;
    const y = padT + (1 - (entry[selectedMetric] - yMin) / (yMax - yMin || 1)) * innerH;
    return { x, y, entry };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
      : '';

  const activeColor = METRIC_META[selectedMetric].color;
  const activeUnit = METRIC_META[selectedMetric].unit;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* KPI Row */}
      <div className="kpi-grid" style={{ marginBlockEnd: 0 }}>
        <div className="kpi-card">
          <div className="kpi-label">
            <span>Current Weight</span>
            <Scale size={15} color="#22d3ee" />
          </div>
          <div className="kpi-value mono">{latest ? `${latest.weightKg} kg` : '—'}</div>
          <div className="kpi-meta" style={{ color: weightDelta <= 0 ? '#10b981' : '#f59e0b' }}>
            {weightDelta <= 0 ? <TrendingDown size={14} /> : <TrendingUp size={14} />}
            {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg since {first?.date ?? 'start'}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Body Fat %</span>
            <Ruler size={15} color="#f59e0b" />
          </div>
          <div className="kpi-value mono">{latest ? `${latest.bodyFatPct}%` : '—'}</div>
          <div className="kpi-meta" style={{ color: bfDelta <= 0 ? '#10b981' : '#f59e0b' }}>
            {bfDelta > 0 ? `+${bfDelta}%` : `${bfDelta}%`} change
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Est. Lean Mass</span>
            <span className="badge badge-emerald">FFM</span>
          </div>
          <div className="kpi-value mono">{leanMass} kg</div>
          <div className="kpi-meta">Fat-free body mass</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Waist / Hip Ratio</span>
            <span className="badge badge-cyan">{latest ? `${latest.waistCm}cm` : '—'}</span>
          </div>
          <div className="kpi-value mono">{waistHipRatio}</div>
          <div className="kpi-meta">Metabolic symmetry index</div>
        </div>
      </div>

      {/* Interactive Trend Chart */}
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {(Object.keys(METRIC_META) as MetricKey[]).map((key) => (
              <button
                key={key}
                className="btn btn-sm"
                onClick={() => setSelectedMetric(key)}
                style={{
                  background: selectedMetric === key ? 'rgba(34,211,238,0.16)' : 'var(--bg-surface)',
                  borderColor: selectedMetric === key ? METRIC_META[key].color : 'var(--border-subtle)',
                  color: selectedMetric === key ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}
              >
                {METRIC_META[key].label}
              </button>
            ))}
          </div>

          <button className="btn btn-primary btn-sm" onClick={() => setShowForm((v) => !v)}>
            <Plus size={14} /> {showForm ? 'Close Form' : 'Log Check-In'}
          </button>
        </div>

        {/* Add Check-In Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            style={{
              padding: '1rem',
              borderRadius: 12,
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-strong)',
              marginBlockEnd: '1.25rem',
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: '0.7rem',
              }}
            >
              <div>
                <label className="field-label">Date</label>
                <input
                  className="input"
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div>
                <label className="field-label">Weight (kg)</label>
                <input
                  className="input mono"
                  type="number"
                  step="0.1"
                  required
                  value={form.weightKg}
                  onChange={(e) => setForm({ ...form, weightKg: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="field-label">Body Fat (%)</label>
                <input
                  className="input mono"
                  type="number"
                  step="0.1"
                  required
                  value={form.bodyFatPct}
                  onChange={(e) => setForm({ ...form, bodyFatPct: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="field-label">Chest (cm)</label>
                <input
                  className="input mono"
                  type="number"
                  step="0.1"
                  value={form.chestCm}
                  onChange={(e) => setForm({ ...form, chestCm: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="field-label">Waist (cm)</label>
                <input
                  className="input mono"
                  type="number"
                  step="0.1"
                  value={form.waistCm}
                  onChange={(e) => setForm({ ...form, waistCm: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="field-label">Hips (cm)</label>
                <input
                  className="input mono"
                  type="number"
                  step="0.1"
                  value={form.hipsCm}
                  onChange={(e) => setForm({ ...form, hipsCm: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="field-label">Arms (cm)</label>
                <input
                  className="input mono"
                  type="number"
                  step="0.1"
                  value={form.armsCm}
                  onChange={(e) => setForm({ ...form, armsCm: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="field-label">Thighs (cm)</label>
                <input
                  className="input mono"
                  type="number"
                  step="0.1"
                  value={form.thighsCm}
                  onChange={(e) => setForm({ ...form, thighsCm: Number(e.target.value) })}
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginBlockStart: '0.8rem', alignItems: 'center' }}>
              <input
                className="input"
                placeholder="Notes (e.g. fasted morning check-in)"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
              <button type="submit" className="btn btn-primary">
                Save Check-In
              </button>
            </div>
          </form>
        )}

        {/* SVG Chart */}
        <div style={{ inlineSize: '100%', overflowX: 'auto' }}>
          <svg viewBox={`0 0 ${chartW} ${chartH}`} style={{ inlineSize: '100%', minInlineSize: 480, blockSize: 'auto' }}>
            <defs>
              <linearGradient id="metricGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={activeColor} stopOpacity="0.32" />
                <stop offset="100%" stopColor={activeColor} stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines */}
            {[0, 0.33, 0.66, 1].map((t) => {
              const y = padT + t * innerH;
              const val = yMax - t * (yMax - yMin);
              return (
                <g key={t}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={chartW - padR}
                    y2={y}
                    stroke="rgba(148,163,184,0.12)"
                    strokeDasharray="4 4"
                  />
                  <text x={padL - 8} y={y + 4} textAnchor="end" fill="#64748b" fontSize="10.5" className="mono">
                    {val.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {areaPath && <path d={areaPath} fill="url(#metricGrad)" />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke={activeColor}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {points.map((p, idx) => {
              const isHovered = hoveredIdx === idx;
              return (
                <g
                  key={p.entry.id}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  style={{ cursor: 'pointer' }}
                >
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isHovered ? 6 : 4}
                    fill="#070b12"
                    stroke={activeColor}
                    strokeWidth="2.5"
                  />
                  <text
                    x={p.x}
                    y={chartH - 10}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="10"
                    className="mono"
                  >
                    {p.entry.date.slice(5)}
                  </text>
                  {isHovered && (
                    <g>
                      <rect
                        x={Math.min(chartW - 104, Math.max(padL, p.x - 42))}
                        y={Math.max(4, p.y - 34)}
                        width="84"
                        height="24"
                        rx="6"
                        fill="#141e30"
                        stroke={activeColor}
                        strokeWidth="1"
                      />
                      <text
                        x={Math.min(chartW - 62, Math.max(padL + 42, p.x))}
                        y={Math.max(20, p.y - 18)}
                        textAnchor="middle"
                        fill="#f1f5f9"
                        fontSize="11"
                        fontWeight="600"
                        className="mono"
                      >
                        {p.entry[selectedMetric]} {activeUnit}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* History Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Measurement Log</h3>
          <span className="badge badge-slate">{sorted.length} check-ins</span>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Weight</th>
                <th>Body Fat</th>
                <th>Chest</th>
                <th>Waist</th>
                <th>Hips</th>
                <th>Arms</th>
                <th>Thighs</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {[...sorted].reverse().map((m) => (
                <tr key={m.id}>
                  <td className="mono">{m.date}</td>
                  <td className="mono" style={{ fontWeight: 600, color: '#22d3ee' }}>
                    {m.weightKg} kg
                  </td>
                  <td className="mono">{m.bodyFatPct}%</td>
                  <td className="mono">{m.chestCm} cm</td>
                  <td className="mono">{m.waistCm} cm</td>
                  <td className="mono">{m.hipsCm} cm</td>
                  <td className="mono">{m.armsCm} cm</td>
                  <td className="mono">{m.thighsCm} cm</td>
                  <td style={{ textAlign: 'end' }}>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => onDeleteMeasurement(m.id)}
                      title="Delete entry"
                    >
                      <Trash2 size={14} color="#64748b" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
