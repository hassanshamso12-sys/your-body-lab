import { useMemo, useState } from 'react';
import {
  Building2,
  Check,
  Clock,
  Dumbbell,
  Flame,
  Home,
  Play,
  Plus,
  Scale,
  Sparkles,
  Target,
  Trees,
} from 'lucide-react';
import { MUSCLES } from '../data/anatomyData';
import type { MuscleFatigueInfo } from '../data/initialState';
import { formatISODate } from '../data/initialState';
import {
  computeTargetProgress,
  getSmartDailyPlans,
  LOCATION_EQUIPMENT_OPTIONS,
} from '../data/smartCoach';
import { LOCATION_META } from '../data/workoutPrograms';
import type { AppTab, BodyLabState, EquipmentId, MuscleGroupId, WorkoutLocation } from '../types';
import { MiniMuscleMap } from './MiniMuscleMap';
import { calcSessionVolume } from './WorkoutTracker';

interface OverviewDashboardProps {
  state: BodyLabState;
  recovery: Record<MuscleGroupId, MuscleFatigueInfo>;
  onNavigate: (tab: AppTab) => void;
  onStartLocationWorkout: (loc: WorkoutLocation) => void;
  onToggleEquipment: (loc: WorkoutLocation, eq: EquipmentId) => void;
  onQuickLogWeight: (weightKg: number) => void;
  onResumeWorkout: () => void;
  onOpenOnboarding: () => void;
}

const LOC_ICONS: Record<WorkoutLocation, typeof Home> = {
  home: Home,
  outdoor: Trees,
  gym: Building2,
};

export function OverviewDashboard({
  state,
  recovery,
  onNavigate,
  onStartLocationWorkout,
  onToggleEquipment,
  onQuickLogWeight,
  onResumeWorkout,
  onOpenOnboarding,
}: OverviewDashboardProps) {
  const [heroLoc, setHeroLoc] = useState<WorkoutLocation>(state.profile.preferredLocation || 'home');
  const [selectedDate, setSelectedDate] = useState<string>(formatISODate(0));
  const [showWeightInput, setShowWeightInput] = useState(false);

  const sortedMetrics = [...state.measurements].sort((a, b) => a.date.localeCompare(b.date));
  const latestMetric = sortedMetrics[sortedMetrics.length - 1];
  const firstMetric = sortedMetrics[0];
  const [weightDraft, setWeightDraft] = useState<number>(
    latestMetric?.weightKg ?? state.profile.weightKg
  );

  const todayISO = formatISODate(0);
  const last7Dates = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const iso = formatISODate(6 - i);
      const d = new Date(iso + 'T12:00:00');
      return {
        iso,
        weekday: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2).toUpperCase(),
        dayNum: d.getDate(),
      };
    });
  }, []);

  const last7Set = new Set(last7Dates.map((d) => d.iso));
  const weeklyWorkouts = state.workouts.filter((w) => last7Set.has(w.date));
  const totalMinutes = state.workouts.reduce((sum, w) => sum + w.durationMin, 0);

  const weightDelta =
    latestMetric && firstMetric
      ? +(latestMetric.weightKg - firstMetric.weightKg).toFixed(1)
      : 0;
  const targetProgress = computeTargetProgress(
    state.profile,
    latestMetric,
    Math.max(1, weeklyWorkouts.length)
  );

  // Body Weight Area Chart with dashed gold goal line
  const chartData = useMemo(() => {
    const pts = sortedMetrics.slice(-7);
    const w = 360;
    const h = 110;
    const padX = 12;
    const padY = 14;
    const vals = [...pts.map((p) => p.weightKg), targetProgress.targetWeightKg];
    const min = Math.min(...vals) - 0.8;
    const max = Math.max(...vals) + 0.8;
    const span = Math.max(1, max - min);

    const coords = pts.map((p, idx) => {
      const x = pts.length <= 1 ? w / 2 : padX + (idx / (pts.length - 1)) * (w - padX * 2);
      const y = padY + (1 - (p.weightKg - min) / span) * (h - padY * 2);
      return { x, y, date: p.date, weight: p.weightKg };
    });

    const line = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const area =
      coords.length > 0
        ? `${line} L ${coords[coords.length - 1].x.toFixed(1)} ${h - 8} L ${coords[0].x.toFixed(1)} ${h - 8} Z`
        : '';
    const goalY = padY + (1 - (targetProgress.targetWeightKg - min) / span) * (h - padY * 2);

    return { w, h, line, area, goalY, coords };
  }, [sortedMetrics, targetProgress.targetWeightKg]);

  const heroPlan = useMemo(() => {
    const plans = getSmartDailyPlans(
      heroLoc,
      state.profile,
      recovery,
      state.workouts.length,
      state.equipmentByLocation[heroLoc]
    );
    const plan = plans[0];
    const primary = Array.from(new Set(plan.exercises.map((e) => e.primaryMuscle)));
    return { plan, primary };
  }, [heroLoc, state.profile, recovery, state.workouts.length, state.equipmentByLocation]);

  const draft = state.activeDraft;
  const draftTotalSets = draft ? draft.exercises.reduce((s, ex) => s + ex.sets.length, 0) : 0;
  const draftDoneSets = draft
    ? draft.exercises.reduce((s, ex) => s + ex.sets.filter((st) => st.completed).length, 0)
    : 0;

  // Selected calendar day breakdown
  const dayWorkouts = state.workouts.filter((w) => w.date === selectedDate);
  const dayWeight =
    [...sortedMetrics].reverse().find((m) => m.date <= selectedDate) ?? latestMetric;
  const dayMinutes = dayWorkouts.reduce((s, w) => s + w.durationMin, 0);
  const dayVolume = dayWorkouts.reduce((s, w) => s + calcSessionVolume(w), 0);
  const dayPrimary = Array.from(
    new Set(dayWorkouts.flatMap((w) => w.exercises.map((e) => e.primaryMuscle)))
  );
  const daySecondary = Array.from(
    new Set(dayWorkouts.flatMap((w) => w.exercises.flatMap((e) => e.secondaryMuscles)))
  ).filter((m) => !dayPrimary.includes(m));

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxInlineSize: 760, marginInline: 'auto' }}>
      {/* Clean Header Strip */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 700, letterSpacing: '-0.03em' }}>
            Hi, {state.profile.name || 'Athlete'}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{todayFormatted}</div>
        </div>
        <button type="button" className="btn btn-sm" onClick={onOpenOnboarding}>
          <Sparkles size={13} color="#16a34a" /> Setup Quiz
        </button>
      </div>

      {/* CARD 1: This Week Calendar + Today's Workout Row (openGym-inspired) */}
      <div className="card" style={{ padding: '1.1rem' }}>
        <div style={{ textAlign: 'center', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBlockEnd: '0.75rem' }}>
          This week
        </div>

        {/* 7-Day Strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 4, marginBlockEnd: '0.95rem' }}>
          {last7Dates.map((d) => {
            const hasWorkout = state.workouts.some((w) => w.date === d.iso);
            const isSelected = selectedDate === d.iso;
            const isToday = d.iso === todayISO;
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => setSelectedDate(d.iso)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  padding: '2px 0',
                }}
              >
                <span style={{ fontSize: '0.66rem', fontWeight: 700, color: isToday ? '#16a34a' : 'var(--text-muted)' }}>
                  {d.weekday}
                </span>
                <span
                  className="mono"
                  style={{
                    inlineSize: 32,
                    blockSize: 32,
                    borderRadius: 99,
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    background: isSelected ? '#22c55e' : isToday ? 'rgba(34,197,94,0.14)' : 'transparent',
                    color: isSelected ? '#ffffff' : isToday ? '#15803d' : 'var(--text-primary)',
                  }}
                >
                  {d.dayNum}
                </span>
                <span
                  style={{
                    inlineSize: 5,
                    blockSize: 5,
                    borderRadius: 99,
                    background: hasWorkout ? '#22c55e' : 'transparent',
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* TODAY / RESUME Pill Row */}
        <div
          style={{
            padding: '0.7rem 0.85rem',
            borderRadius: 14,
            background: 'rgba(15, 23, 42, 0.045)',
            border: '1px solid rgba(15, 23, 42, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minInlineSize: 0 }}>
            <span
              style={{
                inlineSize: 34,
                blockSize: 34,
                borderRadius: 10,
                background: '#22c55e',
                color: '#ffffff',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <Dumbbell size={17} />
            </span>
            <div style={{ minInlineSize: 0 }}>
              <div style={{ fontSize: '0.66rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
                {draft && draft.exercises.length > 0 ? 'IN PROGRESS' : 'TODAY'}
              </div>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {draft && draft.exercises.length > 0
                  ? `${draft.title} · ${draftDoneSets}/${draftTotalSets} sets`
                  : `${heroPlan.plan.focus} · ${heroPlan.plan.estimatedMin}m`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              draft && draft.exercises.length > 0
                ? onResumeWorkout()
                : onStartLocationWorkout(heroLoc)
            }
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: 10,
              border: 'none',
              background: '#22c55e',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.82rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              flexShrink: 0,
            }}
          >
            <Play size={13} />
            {draft && draft.exercises.length > 0 ? 'Resume' : 'Start'}
          </button>
        </div>
      </div>

      {/* CARD 2: Location & Available Gear Check-In Bar */}
      <div className="card" style={{ padding: '0.95rem 1.1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span
              style={{
                inlineSize: 34,
                blockSize: 34,
                borderRadius: 10,
                background: '#2563eb',
                color: '#ffffff',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {(() => {
                const Icon = LOC_ICONS[heroLoc];
                return <Icon size={17} />;
              })()}
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{LOCATION_META[heroLoc].label}</div>
              <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
                {heroPlan.plan.recommendedMuscleCountLabel} · {heroPlan.plan.avgFreshnessPct}% fresh
              </div>
            </div>
          </div>

          <div className="segmented">
            {(['home', 'outdoor', 'gym'] as WorkoutLocation[]).map((l) => (
              <button
                key={l}
                type="button"
                className={heroLoc === l ? 'active' : ''}
                onClick={() => setHeroLoc(l)}
              >
                {l === 'home' ? 'Home' : l === 'outdoor' ? 'Outdoor' : 'Gym'}
              </button>
            ))}
          </div>
        </div>

        {/* Gear Chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBlockStart: '0.75rem' }}>
          {LOCATION_EQUIPMENT_OPTIONS[heroLoc].map((opt) => {
            const active = (state.equipmentByLocation[heroLoc] ?? []).includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onToggleEquipment(heroLoc, opt.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                  padding: '3px 9px',
                  borderRadius: 99,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  border: `1px solid ${active ? 'var(--btn-primary-bg)' : 'var(--border-subtle)'}`,
                  background: active ? 'var(--btn-primary-bg)' : 'var(--bg-input)',
                  color: active ? 'var(--btn-primary-text)' : 'var(--text-secondary)',
                }}
              >
                {active && <Check size={10} />}
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* CARD 3: Body Weight & Goal Target Chart (openGym Signature Card) */}
      <div className="card" style={{ padding: '1.1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '0.45rem' }}>
          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Body weight
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span className="mono" style={{ fontSize: '0.76rem', color: '#b45309', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <Target size={13} /> {targetProgress.targetWeightKg} kg
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: '#16a34a', padding: '2px 6px' }}
              onClick={() => setShowWeightInput((v) => !v)}
            >
              <Plus size={13} /> Log
            </button>
          </div>
        </div>

        {showWeightInput && (
          <div style={{ display: 'flex', gap: 6, marginBlockEnd: '0.7rem', alignItems: 'center' }}>
            <input
              className="input mono"
              style={{ maxInlineSize: 110, padding: '0.35rem 0.6rem' }}
              type="number"
              step="0.1"
              value={weightDraft}
              onChange={(e) => setWeightDraft(Number(e.target.value))}
            />
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>kg</span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                onQuickLogWeight(weightDraft);
                setShowWeightInput(false);
              }}
            >
              Save
            </button>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span className="mono" style={{ fontSize: '1.7rem', fontWeight: 800, letterSpacing: '-0.03em' }}>
              {targetProgress.currentWeightKg}
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>kg</span>
            <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700, color: weightDelta <= 0 ? '#16a34a' : '#d97706' }}>
              {weightDelta <= 0 ? `↓ ${Math.abs(weightDelta)}` : `↑ ${weightDelta}`}
            </span>
          </div>
          <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            {targetProgress.daysLeft}d left · {targetProgress.currentBodyFatPct}% BF
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBlock: '4px 10px' }}>
          <span style={{ fontSize: '0.75rem', color: '#b45309', fontWeight: 600 }}>
            Goal {targetProgress.targetWeightKg} kg · {Math.abs(targetProgress.weightRemainingKg)} kg to go
          </span>
          <span className="badge badge-emerald mono" style={{ fontSize: '0.67rem' }}>
            Est. {targetProgress.estimatedDateFormatted} ({targetProgress.rhythmDeltaLabel})
          </span>
        </div>

        {/* Green Area Chart + Dashed Gold Goal Line */}
        <svg viewBox={`0 0 ${chartData.w} ${chartData.h}`} style={{ inlineSize: '100%', blockSize: 'auto', maxBlockSize: 120 }}>
          <defs>
            <linearGradient id="ogWeightGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {/* Dashed Gold Goal Line */}
          <line
            x1="12"
            y1={chartData.goalY}
            x2={chartData.w - 12}
            y2={chartData.goalY}
            stroke="#eab308"
            strokeWidth="1.8"
            strokeDasharray="5 5"
          />
          <text
            x={chartData.w - 14}
            y={chartData.goalY - 5}
            textAnchor="end"
            fill="#ca8a04"
            fontSize="10"
            fontWeight="700"
            className="mono"
          >
            {targetProgress.targetWeightKg}
          </text>
          {chartData.area && <path d={chartData.area} fill="url(#ogWeightGrad)" />}
          {chartData.line && (
            <path
              d={chartData.line}
              fill="none"
              stroke="#16a34a"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {chartData.coords.map((c) => (
            <circle key={c.date} cx={c.x} cy={c.y} r="3.2" fill="#16a34a" />
          ))}
        </svg>
      </div>

      {/* CARD 4: Motivation Streak Bar */}
      <button
        type="button"
        className="card"
        onClick={() => onNavigate('workouts')}
        style={{
          padding: '0.95rem 1.1rem',
          textAlign: 'start',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
          <span
            style={{
              inlineSize: 38,
              blockSize: 38,
              borderRadius: 12,
              background: 'rgba(249, 115, 22, 0.12)',
              color: '#ea580c',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Flame size={20} />
          </span>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1rem', fontFamily: 'var(--font-display)' }}>
              {weeklyWorkouts.length} / 4 this week
            </div>
            <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
              {state.workouts.length} workouts total · {totalMinutes} min trained
            </div>
          </div>
        </div>
        <span className="badge badge-emerald mono">{targetProgress.weightProgressPct}% goal</span>
      </button>

      {/* CARD 5: Selected Day History Inspector (Targeted Muscles, Time, Weight) */}
      <div className="card" style={{ padding: '1rem 1.1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '0.65rem' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Selected Day · {selectedDate}
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ fontSize: '0.74rem', padding: '2px 6px' }}
            onClick={() => onNavigate('anatomy')}
          >
            Body Map →
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.9rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <MiniMuscleMap primary={dayPrimary} secondary={daySecondary} height={68} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                {dayWorkouts.length > 0 ? dayWorkouts.map((w) => w.title).join(' + ') : 'Rest & Recovery'}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBlockStart: 4 }}>
                {dayPrimary.length > 0 ? (
                  dayPrimary.map((m) => (
                    <span key={m} className="badge badge-emerald" style={{ fontSize: '0.66rem', padding: '1px 6px' }}>
                      {MUSCLES[m].name}
                    </span>
                  ))
                ) : (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No session logged</span>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 2 }}>
                <Clock size={10} /> TIME
              </div>
              <div className="mono" style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                {dayMinutes > 0 ? `${dayMinutes}m` : '—'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 2 }}>
                <Dumbbell size={10} /> LIFTED
              </div>
              <div className="mono" style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                {dayVolume > 0 ? `${dayVolume.toLocaleString()}kg` : '—'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 2 }}>
                <Scale size={10} /> WEIGHT
              </div>
              <div className="mono" style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                {dayWeight ? `${dayWeight.weightKg}kg` : '—'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
