import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Flame,
  Home,
  Sparkles,
  Trees,
  X,
} from 'lucide-react';
import { formatFutureISODate } from '../data/initialState';
import {
  computeSmartNutrition,
  computeTargetProgress,
  FOCUS_META,
  GOAL_META,
  LOCATION_EQUIPMENT_OPTIONS,
} from '../data/smartCoach';
import { LOCATION_META } from '../data/workoutPrograms';
import type {
  BiologicalSex,
  EquipmentId,
  ExperienceLevel,
  FitnessGoal,
  NutritionGoals,
  TargetFocus,
  UserProfile,
  WorkoutLocation,
} from '../types';

interface OnboardingWizardProps {
  profile: UserProfile;
  equipmentByLocation: Record<WorkoutLocation, EquipmentId[]>;
  onComplete: (
    profile: UserProfile,
    equipmentByLocation: Record<WorkoutLocation, EquipmentId[]>,
    smartNutrition: NutritionGoals
  ) => void;
  onSkip: () => void;
}

const TOTAL_STEPS = 6;

const LOC_ICONS: Record<WorkoutLocation, typeof Home> = {
  home: Home,
  outdoor: Trees,
  gym: Building2,
};

export function OnboardingWizard({
  profile,
  equipmentByLocation,
  onComplete,
  onSkip,
}: OnboardingWizardProps) {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<UserProfile>({ ...profile });
  const [eqMap, setEqMap] = useState<Record<WorkoutLocation, EquipmentId[]>>({
    home: [...equipmentByLocation.home],
    outdoor: [...equipmentByLocation.outdoor],
    gym: [...equipmentByLocation.gym],
  });

  const loc = draft.preferredLocation;
  const prescription = computeSmartNutrition(draft);
  const targetPreview = computeTargetProgress(draft);
  const progressPct = Math.round((step / TOTAL_STEPS) * 100);

  const toggleEq = (id: EquipmentId) => {
    setEqMap((prev) => {
      const cur = prev[loc] ?? [];
      if (loc === 'home' && id === 'bodyweight') return prev;
      const exists = cur.includes(id);
      const next = exists ? cur.filter((x) => x !== id) : [...cur, id];
      if (next.length === 0) return prev;
      return { ...prev, [loc]: next };
    });
  };

  const toggleFocus = (focus: TargetFocus) => {
    setDraft((prev) => {
      if (focus === 'full-body') return { ...prev, focusAreas: ['full-body'] };
      const clean = prev.focusAreas.filter((f) => f !== 'full-body');
      const next = clean.includes(focus)
        ? clean.filter((f) => f !== focus)
        : [...clean, focus].slice(0, 3);
      return { ...prev, focusAreas: next.length ? next : ['full-body'] };
    });
  };

  const finish = () => {
    onComplete(
      {
        ...draft,
        name: draft.name.trim() || 'Athlete',
        startWeightKg: draft.weightKg,
        profileConfigured: true,
      },
      eqMap,
      prescription.goals
    );
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(10px)',
        display: 'grid',
        placeItems: 'center',
        padding: '1rem',
      }}
    >
      <div
        className="card"
        style={{
          inlineSize: '100%',
          maxInlineSize: 560,
          background: 'var(--bg-modal)',
          borderColor: 'var(--border-strong)',
          padding: '1.5rem',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.24)',
          maxBlockSize: '92dvb',
          overflowY: 'auto',
        }}
      >
        {/* Top Progress Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '0.6rem' }}>
          <span className="mono" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            STEP {step} OF {TOTAL_STEPS}
          </span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onSkip}>
            Skip <X size={14} />
          </button>
        </div>
        <div className="progress-track" style={{ blockSize: 6, marginBlockEnd: '1.4rem' }}>
          <div className="progress-fill" style={{ inlineSize: `${progressPct}%`, background: '#059669' }} />
        </div>

        {/* STEP 1: Welcome + Name + Sex */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div>
              <span className="badge badge-emerald" style={{ marginBlockEnd: '0.5rem' }}>
                <Sparkles size={12} /> Welcome to Your Body Lab
              </span>
              <h2 className="page-title" style={{ fontSize: '1.5rem' }}>
                Let&apos;s build your personal plan
              </h2>
              <p className="page-subtitle">
                30 seconds — zero guesswork. Every workout will match your body, energy, and gear.
              </p>
            </div>

            <div>
              <label className="field-label">What should we call you?</label>
              <input
                className="input"
                placeholder="Your first name"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </div>

            <div>
              <label className="field-label">Select profile</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem' }}>
                {(['male', 'female'] as BiologicalSex[]).map((sex) => {
                  const active = draft.sex === sex;
                  return (
                    <button
                      key={sex}
                      type="button"
                      onClick={() => setDraft({ ...draft, sex })}
                      style={{
                        padding: '1.1rem',
                        borderRadius: 14,
                        border: `2px solid ${active ? '#0f172a' : 'rgba(15,23,42,0.12)'}`,
                        background: active ? '#0f172a' : 'rgba(15,23,42,0.03)',
                        color: active ? '#ffffff' : 'var(--text-primary)',
                        fontWeight: 700,
                        fontSize: '1rem',
                        textTransform: 'capitalize',
                      }}
                    >
                      {sex}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Main Goal */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <h2 className="page-title" style={{ fontSize: '1.45rem' }}>
                What&apos;s your #1 goal right now?
              </h2>
              <p className="page-subtitle">We&apos;ll tune your reps, rest timer, and daily calories automatically.</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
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
                      padding: '0.9rem 1rem',
                      borderRadius: 14,
                      border: `2px solid ${active ? '#059669' : 'rgba(15,23,42,0.1)'}`,
                      background: active ? 'rgba(5,150,105,0.08)' : 'rgba(15,23,42,0.025)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{g.label}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBlockStart: 2 }}>
                        {g.repStrategy}
                      </div>
                    </div>
                    {active && <Check size={18} color="#059669" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: Preferred Location */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            <div>
              <h2 className="page-title" style={{ fontSize: '1.45rem' }}>
                Where do you usually train?
              </h2>
              <p className="page-subtitle">You can switch anytime with one tap on your Home screen.</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {(['home', 'outdoor', 'gym'] as WorkoutLocation[]).map((l) => {
                const Icon = LOC_ICONS[l];
                const meta = LOCATION_META[l];
                const active = draft.preferredLocation === l;
                return (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setDraft({ ...draft, preferredLocation: l })}
                    style={{
                      textAlign: 'start',
                      padding: '1rem',
                      borderRadius: 14,
                      border: `2px solid ${active ? 'var(--btn-primary-bg)' : 'var(--border-subtle)'}`,
                      background: active ? 'var(--bg-surface)' : 'var(--bg-input)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.85rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      <span
                        style={{
                          inlineSize: 40,
                          blockSize: 40,
                          borderRadius: 11,
                          background: active ? '#0f172a' : 'rgba(15,23,42,0.07)',
                          color: active ? '#ffffff' : '#0f172a',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        <Icon size={20} />
                      </span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '1rem' }}>{meta.label}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{meta.tagline}</div>
                      </div>
                    </div>
                    {active && <Check size={18} color="#059669" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 4: Available Equipment / Outdoor Activities */}
        {step === 4 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            <div>
              <h2 className="page-title" style={{ fontSize: '1.45rem' }}>
                {loc === 'home'
                  ? 'What do you have at home?'
                  : loc === 'outdoor'
                  ? 'What do you want to do outdoors?'
                  : 'What gym gear do you like using?'}
              </h2>
              <p className="page-subtitle">
                Tap everything you have access to — we&apos;ll only recommend matching exercises.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.6rem' }}>
              {LOCATION_EQUIPMENT_OPTIONS[loc].map((opt) => {
                const active = (eqMap[loc] ?? []).includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleEq(opt.id)}
                    style={{
                      padding: '0.9rem',
                      borderRadius: 12,
                      border: `2px solid ${active ? 'var(--btn-primary-bg)' : 'var(--border-subtle)'}`,
                      background: active ? 'var(--btn-primary-bg)' : 'var(--bg-input)',
                      color: active ? 'var(--btn-primary-text)' : 'var(--text-primary)',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>{opt.label}</span>
                    {active && <Check size={16} color="#34d399" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 5: Experience Stage & Target Focus */}
        {step === 5 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div>
              <h2 className="page-title" style={{ fontSize: '1.45rem' }}>
                Your stage & focus areas
              </h2>
              <p className="page-subtitle">We start easy and build momentum — no overwhelm.</p>
            </div>

            <div>
              <label className="field-label">Current Training Stage</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.55rem' }}>
                {(['beginner', 'intermediate', 'advanced'] as ExperienceLevel[]).map((lvl) => {
                  const active = draft.experience === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDraft({ ...draft, experience: lvl })}
                      style={{
                        padding: '0.75rem 0.5rem',
                        borderRadius: 12,
                        border: `2px solid ${active ? 'var(--btn-primary-bg)' : 'var(--border-subtle)'}`,
                        background: active ? 'var(--btn-primary-bg)' : 'var(--bg-input)',
                        color: active ? 'var(--btn-primary-text)' : 'var(--text-primary)',
                        fontWeight: 700,
                        fontSize: '0.84rem',
                        textTransform: 'capitalize',
                      }}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="field-label">Areas you want to focus on</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {(Object.keys(FOCUS_META) as TargetFocus[]).map((f) => {
                  const active = draft.focusAreas.includes(f);
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => toggleFocus(f)}
                      style={{
                        padding: '0.55rem 0.85rem',
                        borderRadius: 99,
                        border: `1.5px solid ${active ? '#059669' : 'var(--border-subtle)'}`,
                        background: active ? 'rgba(5,150,105,0.14)' : 'var(--bg-input)',
                        color: active ? 'var(--accent-emerald)' : 'var(--text-secondary)',
                        fontWeight: 600,
                        fontSize: '0.82rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      {active && <Check size={13} />}
                      {FOCUS_META[f].label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: Body Stats, Target Weight/BF & Target Date */}
        {step === 6 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            <div>
              <h2 className="page-title" style={{ fontSize: '1.4rem' }}>
                Your stats & target date
              </h2>
              <p className="page-subtitle">
                We&apos;ll track your weight & body composition toward this date after every workout.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem' }}>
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
                <label className="field-label">Current Weight (kg)</label>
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
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem' }}>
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

            {/* Quick Target Timeline Presets */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)', fontWeight: 600 }}>Quick target:</span>
              {[
                { label: '8 Weeks', days: 56 },
                { label: '12 Weeks', days: 84 },
                { label: '6 Months', days: 180 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="btn btn-sm"
                  style={{ padding: '0.24rem 0.6rem', fontSize: '0.72rem' }}
                  onClick={() => setDraft({ ...draft, targetDate: formatFutureISODate(p.days) })}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div
              style={{
                padding: '0.9rem',
                borderRadius: 14,
                background: 'rgba(5, 150, 105, 0.08)',
                border: '1px solid rgba(5, 150, 105, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#047857', fontSize: '0.88rem' }}>
                  <Flame size={15} /> {targetPreview.daysLeft} days to reach {draft.targetWeightKg} kg · {draft.targetBodyFatPct}% BF
                </span>
                <span className="badge badge-emerald mono">
                  ~{targetPreview.weeklyRateKg} kg/wk · {targetPreview.paceLabel}
                </span>
              </div>
              <div className="mono" style={{ fontSize: '0.8rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', color: 'var(--text-secondary)' }}>
                <span><strong>{prescription.goals.calories}</strong> kcal/day</span>
                <span><strong>{prescription.goals.proteinG}g</strong> protein</span>
                <span><strong>{(prescription.goals.waterMl / 1000).toFixed(1)}L</strong> water</span>
              </div>
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBlockStart: '1.5rem',
            paddingBlockStart: '1rem',
            borderBlockStart: '1px solid var(--border-subtle)',
          }}
        >
          {step > 1 ? (
            <button type="button" className="btn btn-ghost" onClick={() => setStep((s) => s - 1)}>
              <ArrowLeft size={15} /> Back
            </button>
          ) : (
            <span />
          )}

          {step < TOTAL_STEPS ? (
            <button type="button" className="btn btn-primary" onClick={() => setStep((s) => s + 1)}>
              Continue <ArrowRight size={15} />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={finish}>
              Start My Plan <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
