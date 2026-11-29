import { useState } from 'react';
import { Check, Sparkles, Target, User, X } from 'lucide-react';
import { computeSmartNutrition, FOCUS_META, GOAL_META } from '../data/smartCoach';
import type {
  BiologicalSex,
  ExperienceLevel,
  FitnessGoal,
  NutritionGoals,
  TargetFocus,
  UserProfile,
} from '../types';

interface ProfileSetupModalProps {
  profile: UserProfile;
  onSave: (profile: UserProfile, smartNutrition?: NutritionGoals) => void;
  onClose: () => void;
}

export function ProfileSetupModal({ profile, onSave, onClose }: ProfileSetupModalProps) {
  const [draft, setDraft] = useState<UserProfile>({ ...profile });
  const [applyNutrition, setApplyNutrition] = useState(true);

  const prescription = computeSmartNutrition(draft);

  const toggleFocus = (focus: TargetFocus) => {
    setDraft((prev) => {
      if (focus === 'full-body') {
        return { ...prev, focusAreas: ['full-body'] };
      }
      const withoutFull = prev.focusAreas.filter((f) => f !== 'full-body');
      const exists = withoutFull.includes(focus);
      const next = exists
        ? withoutFull.filter((f) => f !== focus)
        : [...withoutFull, focus].slice(0, 3);
      return { ...prev, focusAreas: next.length ? next : ['full-body'] };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      { ...draft, profileConfigured: true },
      applyNutrition ? prescription.goals : undefined
    );
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgba(2, 6, 23, 0.78)',
        backdropFilter: 'blur(8px)',
        display: 'grid',
        placeItems: 'center',
        padding: '1rem',
        overflowY: 'auto',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="card"
        style={{
          inlineSize: '100%',
          maxInlineSize: 720,
          background: 'var(--bg-modal)',
          borderColor: 'var(--border-strong)',
          maxBlockSize: '92dvb',
          overflowY: 'auto',
        }}
      >
        <div className="card-header">
          <div>
            <h2 className="card-title" style={{ fontSize: '1.25rem' }}>
              <User size={20} color="#22d3ee" />
              Personal Body Profile & Goal Engine
            </h2>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Tell Your Body Lab who you are and what you&apos;re aiming for — workouts, 3D coaching, and nutrition targets adapt automatically.
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          {/* Sex Selection + Name */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
            <div>
              <label className="field-label">Your Name</label>
              <input
                className="input"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="Athlete"
              />
            </div>

            <div>
              <label className="field-label">Biological Sex (Calibrates 3D Model, BMR & Training)</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                {(['male', 'female'] as BiologicalSex[]).map((sex) => (
                  <button
                    key={sex}
                    type="button"
                    onClick={() => setDraft({ ...draft, sex })}
                    className="btn"
                    style={{
                      background: draft.sex === sex ? 'rgba(34,211,238,0.18)' : 'var(--bg-surface)',
                      borderColor: draft.sex === sex ? '#22d3ee' : 'var(--border-subtle)',
                      color: draft.sex === sex ? '#67e8f9' : 'var(--text-secondary)',
                      textTransform: 'capitalize',
                    }}
                  >
                    {sex === 'male' ? 'Male' : 'Female'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Biometrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.7rem' }}>
            <div>
              <label className="field-label">Age</label>
              <input
                className="input mono"
                type="number"
                min={14}
                max={95}
                value={draft.age}
                onChange={(e) => setDraft({ ...draft, age: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="field-label">Height (cm)</label>
              <input
                className="input mono"
                type="number"
                min={120}
                max={230}
                value={draft.heightCm}
                onChange={(e) => setDraft({ ...draft, heightCm: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="field-label">Weight (kg)</label>
              <input
                className="input mono"
                type="number"
                step="0.5"
                min={35}
                max={220}
                value={draft.weightKg}
                onChange={(e) => setDraft({ ...draft, weightKg: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="field-label">Training Level</label>
              <select
                className="select"
                value={draft.experience}
                onChange={(e) => setDraft({ ...draft, experience: e.target.value as ExperienceLevel })}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          {/* Target Weight, Body Fat & Target Date */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.7rem' }}>
            <div>
              <label className="field-label">Target Weight (kg)</label>
              <input
                className="input mono"
                type="number"
                step="0.5"
                min={35}
                max={220}
                value={draft.targetWeightKg}
                onChange={(e) => setDraft({ ...draft, targetWeightKg: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="field-label">Target Body Fat (%)</label>
              <input
                className="input mono"
                type="number"
                step="0.5"
                min={6}
                max={45}
                value={draft.targetBodyFatPct}
                onChange={(e) => setDraft({ ...draft, targetBodyFatPct: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="field-label">Target Date</label>
              <input
                className="input mono"
                type="date"
                value={draft.targetDate}
                onChange={(e) => setDraft({ ...draft, targetDate: e.target.value })}
              />
            </div>
          </div>

          {/* Primary Goal */}
          <div>
            <label className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Target size={14} color="#10b981" /> What is your primary goal?
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.55rem' }}>
              {(Object.keys(GOAL_META) as FitnessGoal[]).map((goalKey) => {
                const g = GOAL_META[goalKey];
                const active = draft.goal === goalKey;
                return (
                  <button
                    key={goalKey}
                    type="button"
                    onClick={() => setDraft({ ...draft, goal: goalKey })}
                    style={{
                      textAlign: 'start',
                      padding: '0.75rem',
                      borderRadius: 12,
                      border: `1px solid ${active ? '#10b981' : 'var(--border-subtle)'}`,
                      background: active ? 'rgba(16,185,129,0.14)' : 'var(--bg-surface)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', color: active ? '#6ee7b7' : 'var(--text-primary)' }}>
                      {g.label}
                    </div>
                    <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)' }}>
                      {g.repStrategy}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Focus Areas */}
          <div>
            <label className="field-label">Target Focus Areas (pick up to 3)</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {(Object.keys(FOCUS_META) as TargetFocus[]).map((focusKey) => {
                const active = draft.focusAreas.includes(focusKey);
                return (
                  <button
                    key={focusKey}
                    type="button"
                    onClick={() => toggleFocus(focusKey)}
                    className="btn btn-sm"
                    style={{
                      background: active ? 'rgba(34,211,238,0.18)' : 'var(--bg-surface)',
                      borderColor: active ? '#22d3ee' : 'var(--border-subtle)',
                      color: active ? '#67e8f9' : 'var(--text-secondary)',
                    }}
                  >
                    {active && <Check size={13} />}
                    {FOCUS_META[focusKey].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Smart Prescription Summary */}
          <div
            style={{
              padding: '0.95rem',
              borderRadius: 12,
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.28)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '0.55rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontWeight: 600, fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: 6, color: '#6ee7b7' }}>
                <Sparkles size={15} /> Smart Lab Prescription
              </span>
              <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                BMR {prescription.bmr} · TDEE {prescription.tdee} kcal
              </span>
            </div>

            <div className="mono" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem', fontSize: '0.84rem', marginBlockEnd: '0.65rem' }}>
              <span>Target: <strong>{prescription.goals.calories} kcal</strong></span>
              <span>Protein: <strong>{prescription.goals.proteinG}g</strong></span>
              <span>Carbs: <strong>{prescription.goals.carbsG}g</strong></span>
              <span>Fat: <strong>{prescription.goals.fatG}g</strong></span>
              <span>Water: <strong>{(prescription.goals.waterMl / 1000).toFixed(1)}L</strong></span>
            </div>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={applyNutrition}
                onChange={(e) => setApplyNutrition(e.target.checked)}
              />
              Automatically sync these daily calorie, macro & hydration targets to my Nutrition tab
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Body Profile & Personalize Workouts
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
