import { useState } from 'react';
import { Droplets, Flame, Plus, Settings2, Trash2, Utensils } from 'lucide-react';
import { QUICK_FOOD_PRESETS } from '../data/anatomyData';
import type { MealCategory, MealEntry, NutritionGoals, NutritionLog } from '../types';

interface NutritionTrackerProps {
  nutrition: NutritionLog;
  goals: NutritionGoals;
  onAddMeal: (meal: MealEntry) => void;
  onDeleteMeal: (id: string) => void;
  onUpdateWater: (deltaMl: number) => void;
  onUpdateGoals: (goals: NutritionGoals) => void;
}

const CATEGORIES: { id: MealCategory; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Snacks' },
];

export function NutritionTracker({
  nutrition,
  goals,
  onAddMeal,
  onDeleteMeal,
  onUpdateWater,
  onUpdateGoals,
}: NutritionTrackerProps) {
  const [showGoalEditor, setShowGoalEditor] = useState(false);
  const [goalDraft, setGoalDraft] = useState<NutritionGoals>(goals);

  const [mealForm, setMealForm] = useState({
    name: '',
    category: 'lunch' as MealCategory,
    calories: 450,
    proteinG: 35,
    carbsG: 45,
    fatG: 14,
    serving: '1 serving',
  });

  const totals = nutrition.meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      proteinG: acc.proteinG + m.proteinG,
      carbsG: acc.carbsG + m.carbsG,
      fatG: acc.fatG + m.fatG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );

  const calPct = Math.min(100, Math.round((totals.calories / Math.max(1, goals.calories)) * 100));
  const remaining = goals.calories - totals.calories;
  const ringRadius = 58;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference * (1 - calPct / 100);

  const waterPct = Math.min(100, Math.round((nutrition.waterMl / Math.max(1, goals.waterMl)) * 100));

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealForm.name.trim()) return;
    onAddMeal({
      id: `meal-${Date.now()}`,
      name: mealForm.name.trim(),
      category: mealForm.category,
      calories: Number(mealForm.calories),
      proteinG: Number(mealForm.proteinG),
      carbsG: Number(mealForm.carbsG),
      fatG: Number(mealForm.fatG),
      serving: mealForm.serving.trim() || '1 serving',
    });
    setMealForm((prev) => ({ ...prev, name: '' }));
  };

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGoals(goalDraft);
    setShowGoalEditor(false);
  };

  const macroRows = [
    { label: 'Protein', current: totals.proteinG, target: goals.proteinG, color: '#10b981' },
    { label: 'Carbs', current: totals.carbsG, target: goals.carbsG, color: '#22d3ee' },
    { label: 'Fat', current: totals.fatG, target: goals.fatG, color: '#f59e0b' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Summary Row: Calorie Ring + Macros + Hydration */}
      <div className="grid-2">
        {/* Calories & Macros Card */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Flame size={18} color="#f59e0b" />
              Daily Energy & Macros
            </h3>
            <button
              className="btn btn-sm"
              onClick={() => {
                setGoalDraft(goals);
                setShowGoalEditor((v) => !v);
              }}
            >
              <Settings2 size={14} /> Targets
            </button>
          </div>

          {showGoalEditor && (
            <form
              onSubmit={handleSaveGoals}
              style={{
                padding: '0.85rem',
                borderRadius: 12,
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-strong)',
                marginBlockEnd: '1rem',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(95px, 1fr))',
                gap: '0.6rem',
                alignItems: 'end',
              }}
            >
              <div>
                <label className="field-label">Calories</label>
                <input
                  className="input mono"
                  type="number"
                  value={goalDraft.calories}
                  onChange={(e) => setGoalDraft({ ...goalDraft, calories: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="field-label">Protein (g)</label>
                <input
                  className="input mono"
                  type="number"
                  value={goalDraft.proteinG}
                  onChange={(e) => setGoalDraft({ ...goalDraft, proteinG: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="field-label">Carbs (g)</label>
                <input
                  className="input mono"
                  type="number"
                  value={goalDraft.carbsG}
                  onChange={(e) => setGoalDraft({ ...goalDraft, carbsG: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="field-label">Fat (g)</label>
                <input
                  className="input mono"
                  type="number"
                  value={goalDraft.fatG}
                  onChange={(e) => setGoalDraft({ ...goalDraft, fatG: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="field-label">Water (ml)</label>
                <input
                  className="input mono"
                  type="number"
                  step="100"
                  value={goalDraft.waterMl}
                  onChange={(e) => setGoalDraft({ ...goalDraft, waterMl: Number(e.target.value) })}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm" style={{ blockSize: 38 }}>
                Save
              </button>
            </form>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
            {/* Ring Gauge */}
            <div style={{ position: 'relative', inlineSize: 144, blockSize: 144, flexShrink: 0 }}>
              <svg viewBox="0 0 144 144" style={{ inlineSize: 144, blockSize: 144, transform: 'rotate(-90deg)' }}>
                <circle
                  cx="72"
                  cy="72"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(148,163,184,0.14)"
                  strokeWidth="12"
                />
                <circle
                  cx="72"
                  cy="72"
                  r={ringRadius}
                  fill="none"
                  stroke={remaining < 0 ? '#f43f5e' : '#22d3ee'}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  style={{ transition: 'stroke-dashoffset 320ms ease' }}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                }}
              >
                <span className="mono" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                  {totals.calories}
                </span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  / {goals.calories} kcal
                </span>
                <span
                  style={{
                    fontSize: '0.7rem',
                    marginBlockStart: 2,
                    color: remaining >= 0 ? '#10b981' : '#f43f5e',
                    fontWeight: 600,
                  }}
                >
                  {remaining >= 0 ? `${remaining} left` : `${Math.abs(remaining)} over`}
                </span>
              </div>
            </div>

            {/* Macro Bars */}
            <div style={{ flex: 1, minInlineSize: 190, display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {macroRows.map((m) => {
                const pct = Math.min(100, Math.round((m.current / Math.max(1, m.target)) * 100));
                return (
                  <div key={m.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem', marginBlockEnd: 5 }}>
                      <span style={{ fontWeight: 600 }}>{m.label}</span>
                      <span className="mono" style={{ color: 'var(--text-secondary)' }}>
                        <strong style={{ color: 'var(--text-primary)' }}>{m.current}g</strong> / {m.target}g ({pct}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ inlineSize: `${pct}%`, background: m.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Hydration + Quick Add Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
          <div>
            <div className="card-header">
              <h3 className="card-title">
                <Droplets size={18} color="#38bdf8" />
                Hydration Lab
              </h3>
              <span className="badge badge-cyan mono">
                {(nutrition.waterMl / 1000).toFixed(2)}L / {(goals.waterMl / 1000).toFixed(1)}L
              </span>
            </div>

            <div className="progress-track" style={{ blockSize: 12, marginBlockEnd: '0.85rem' }}>
              <div
                className="progress-fill"
                style={{
                  inlineSize: `${waterPct}%`,
                  background: 'linear-gradient(90deg, #0284c7, #38bdf8)',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button className="btn btn-sm" onClick={() => onUpdateWater(250)}>
                +250 ml
              </button>
              <button className="btn btn-sm" onClick={() => onUpdateWater(500)}>
                +500 ml
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => onUpdateWater(-250)}>
                −250 ml
              </button>
            </div>
          </div>

          {/* Quick-Add Presets */}
          <div style={{ paddingBlockStart: '0.75rem', borderBlockStart: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBlockEnd: '0.55rem' }}>
              One-Click Lab Meals
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {QUICK_FOOD_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  className="btn btn-sm"
                  style={{ fontSize: '0.76rem', background: 'var(--bg-surface)' }}
                  onClick={() =>
                    onAddMeal({
                      ...preset,
                      id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                    })
                  }
                >
                  <Plus size={12} color="#10b981" /> {preset.name.split(',')[0]} ({preset.calories} kcal)
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Custom Food Form */}
      <form className="card" onSubmit={handleAddCustom}>
        <div className="card-header">
          <h3 className="card-title">
            <Utensils size={17} color="#10b981" />
            Log Custom Meal or Food
          </h3>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(180px, 2fr) minmax(110px, 1fr) repeat(4, minmax(75px, 0.7fr)) auto',
            gap: '0.6rem',
            alignItems: 'end',
          }}
        >
          <div>
            <label className="field-label">Food / Meal Name</label>
            <input
              className="input"
              required
              placeholder="e.g. Steak & Roasted Potatoes"
              value={mealForm.name}
              onChange={(e) => setMealForm({ ...mealForm, name: e.target.value })}
            />
          </div>
          <div>
            <label className="field-label">Meal</label>
            <select
              className="select"
              value={mealForm.category}
              onChange={(e) => setMealForm({ ...mealForm, category: e.target.value as MealCategory })}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label">kcal</label>
            <input
              className="input mono"
              type="number"
              min="0"
              value={mealForm.calories}
              onChange={(e) => setMealForm({ ...mealForm, calories: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="field-label">Pro (g)</label>
            <input
              className="input mono"
              type="number"
              min="0"
              value={mealForm.proteinG}
              onChange={(e) => setMealForm({ ...mealForm, proteinG: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="field-label">Carb (g)</label>
            <input
              className="input mono"
              type="number"
              min="0"
              value={mealForm.carbsG}
              onChange={(e) => setMealForm({ ...mealForm, carbsG: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="field-label">Fat (g)</label>
            <input
              className="input mono"
              type="number"
              min="0"
              value={mealForm.fatG}
              onChange={(e) => setMealForm({ ...mealForm, fatG: Number(e.target.value) })}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ blockSize: 40 }}>
            <Plus size={15} /> Add
          </button>
        </div>
      </form>

      {/* Logged Meals by Category */}
      <div className="grid-2">
        {CATEGORIES.map((cat) => {
          const items = nutrition.meals.filter((m) => m.category === cat.id);
          const catCals = items.reduce((s, i) => s + i.calories, 0);
          return (
            <div key={cat.id} className="card">
              <div className="card-header">
                <h4 className="card-title">{cat.label}</h4>
                <span className="mono" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {catCals} kcal
                </span>
              </div>

              {items.length === 0 ? (
                <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)', paddingBlock: '0.5rem' }}>
                  No items logged yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.6rem',
                        padding: '0.65rem 0.75rem',
                        borderRadius: 10,
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.name}</div>
                        <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBlockStart: 2 }}>
                          {item.calories} kcal · P {item.proteinG}g · C {item.carbsG}g · F {item.fatG}g
                        </div>
                      </div>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => onDeleteMeal(item.id)}
                        title="Remove meal"
                      >
                        <Trash2 size={14} color="#64748b" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
