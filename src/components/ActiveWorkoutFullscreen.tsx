import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  Dumbbell,
  Flame,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Timer,
  Trash2,
} from 'lucide-react';
import { MUSCLES } from '../data/anatomyData';
import type { BiologicalSex, MuscleGroupId, WorkoutExercise } from '../types';
import { Exercise3DViewer } from './Exercise3DViewer';

interface ActiveWorkoutFullscreenProps {
  title: string;
  exercises: WorkoutExercise[];
  selectedExId: string | null;
  onSelectExId: (id: string) => void;
  sex: BiologicalSex;
  userWeightKg: number;
  estimatedMin: number;
  clockMode: 'workout' | 'rest';
  onClockModeChange: (mode: 'workout' | 'rest') => void;
  workoutElapsedSec: number;
  workoutRunning: boolean;
  onToggleWorkoutTimer: () => void;
  onResetWorkoutTimer: () => void;
  restSeconds: number;
  restMax: number;
  restRunning: boolean;
  onToggleRestTimer: () => void;
  onSetRestPreset: (sec: number) => void;
  onToggleSetDone: (exId: string, setId: string, nextDone: boolean) => void;
  onUpdateSet: (exId: string, setId: string, patch: Partial<{ weightKg: number; reps: number }>) => void;
  onAddSet: (exId: string) => void;
  onRemoveSet: (exId: string, setId: string) => void;
  onReplaceExercise: (ex: WorkoutExercise) => void;
  onBrowseMuscle: (muscleId: MuscleGroupId) => void;
  onFinishTraining: () => void;
  onMinimize: () => void;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ActiveWorkoutFullscreen({
  title,
  exercises,
  selectedExId,
  onSelectExId,
  sex,
  userWeightKg,
  estimatedMin,
  clockMode,
  onClockModeChange,
  workoutElapsedSec,
  workoutRunning,
  onToggleWorkoutTimer,
  onResetWorkoutTimer,
  restSeconds,
  restMax,
  restRunning,
  onToggleRestTimer,
  onSetRestPreset,
  onToggleSetDone,
  onUpdateSet,
  onAddSet,
  onRemoveSet,
  onReplaceExercise,
  onBrowseMuscle,
  onFinishTraining,
  onMinimize,
}: ActiveWorkoutFullscreenProps) {
  const [heroView, setHeroView] = useState<'clock' | '3d'>('clock');
  const [editingSets, setEditingSets] = useState(false);

  const currentIdx = Math.max(
    0,
    exercises.findIndex((e) => e.id === selectedExId)
  );
  const currentEx = exercises[currentIdx] ?? exercises[0];
  if (!currentEx) return null;

  const hasPrev = currentIdx > 0;
  const hasNext = currentIdx < exercises.length - 1;
  const nextEx = hasNext ? exercises[currentIdx + 1] : null;
  const prevEx = hasPrev ? exercises[currentIdx - 1] : null;

  const exDoneSets = currentEx.sets.filter((s) => s.completed).length;
  const exTotalSets = currentEx.sets.length;
  const exPct = exTotalSets > 0 ? Math.round((exDoneSets / exTotalSets) * 100) : 0;

  const allTotalSets = exercises.reduce((s, e) => s + e.sets.length, 0);
  const allDoneSets = exercises.reduce(
    (s, e) => s + e.sets.filter((st) => st.completed).length,
    0
  );
  const overallPct = allTotalSets > 0 ? Math.round((allDoneSets / allTotalSets) * 100) : 0;

  // Live estimated calories burned so far
  const liveKcal = Math.round(
    ((5.5 * 3.5 * (userWeightKg || 75)) / 200) * (workoutElapsedSec / 60) + allDoneSets * 3.5
  );

  // Clock dial math
  const isRest = clockMode === 'rest';
  const targetSec = Math.max(60, estimatedMin * 60);
  const dialProgress = isRest
    ? restMax > 0
      ? restSeconds / restMax
      : 0
    : Math.min(1, workoutElapsedSec / targetSec);
  const isRunning = isRest ? restRunning : workoutRunning;
  const displayTime = isRest ? formatClock(restSeconds) : formatClock(workoutElapsedSec);
  const dialColor = isRest ? (restSeconds === 0 ? '#e11d48' : '#2563eb') : '#22c55e';

  const r = 82;
  const cx = 100;
  const cy = 100;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - dialProgress);
  const angleRad = (dialProgress * 360 - 90) * (Math.PI / 180);
  const tipX = cx + r * Math.cos(angleRad);
  const tipY = cy + r * Math.sin(angleRad);

  const handleNext = () => {
    if (!nextEx) return;
    onSelectExId(nextEx.id);
    onClockModeChange('workout');
    setEditingSets(false);
  };

  const handlePrev = () => {
    if (!prevEx) return;
    onSelectExId(prevEx.id);
    setEditingSets(false);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 55,
        background: 'var(--bg-base)',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          inlineSize: '100%',
          maxInlineSize: 540,
          marginInline: 'auto',
          padding: '1rem 1.15rem 1.5rem',
          minBlockSize: '100dvb',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '0.95rem',
        }}
      >
        {/* Top Minimal Navigation Bar */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ padding: '0.4rem 0.55rem', borderRadius: 99 }}
              onClick={onMinimize}
              title="Minimize workout (keeps running)"
            >
              <ChevronLeft size={20} />
            </button>

            <div style={{ textAlign: 'center', minInlineSize: 0 }}>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '1.05rem',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {currentEx.name}
              </div>
              <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {title} · {currentIdx + 1} of {exercises.length}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ padding: '0.4rem 0.55rem', borderRadius: 99 }}
              onClick={() => onReplaceExercise(currentEx)}
              title="Replace this exercise"
            >
              <RefreshCw size={16} />
            </button>
          </div>

          {/* Exercise Step Dots / Overall Progress Line */}
          <div style={{ display: 'flex', gap: 5, marginBlockStart: '0.75rem' }}>
            {exercises.map((ex, idx) => {
              const done = ex.sets.length > 0 && ex.sets.every((s) => s.completed);
              const isCur = idx === currentIdx;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    onSelectExId(ex.id);
                    setEditingSets(false);
                  }}
                  title={ex.name}
                  style={{
                    flex: 1,
                    blockSize: 5,
                    borderRadius: 99,
                    border: 'none',
                    padding: 0,
                    background: done
                      ? '#22c55e'
                      : isCur
                      ? 'var(--text-primary)'
                      : 'var(--border-subtle)',
                    transition: 'all 180ms ease',
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Centerpiece: Big Animated Clock with Live 3D Animated Athlete Background */}
        <div
          className="card"
          style={{
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.85rem',
          }}
        >
          {/* Mode Switcher */}
          <div className="segmented">
            <button
              type="button"
              className={heroView === 'clock' && !isRest ? 'active' : ''}
              onClick={() => {
                setHeroView('clock');
                onClockModeChange('workout');
              }}
            >
              Workout Clock
            </button>
            <button
              type="button"
              className={heroView === 'clock' && isRest ? 'active' : ''}
              onClick={() => {
                setHeroView('clock');
                onClockModeChange('rest');
              }}
            >
              Rest Timer
            </button>
            <button
              type="button"
              className={heroView === '3d' ? 'active' : ''}
              onClick={() => setHeroView('3d')}
            >
              3D Form
            </button>
          </div>

          {heroView === 'clock' ? (
            <>
              {/* Stage with Live Animated 3D Body Behind the Clock */}
              <div
                style={{
                  position: 'relative',
                  inlineSize: '100%',
                  blockSize: 256,
                  borderRadius: 16,
                  overflow: 'hidden',
                  border: '1px solid var(--border-subtle)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {/* Live Animated 3D Athlete performing current exercise */}
                <Exercise3DViewer
                  type={currentEx.animationType ?? 'squat'}
                  sex={sex}
                  label={currentEx.name}
                  size="backdrop"
                />

                {/* Soft radial readability overlay so both 3D body & clock shine */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'radial-gradient(circle at 50% 50%, rgba(7, 11, 18, 0.56) 0%, rgba(7, 11, 18, 0.22) 65%, rgba(7, 11, 18, 0.48) 100%)',
                    pointerEvents: 'none',
                  }}
                />

                {/* Glowing Animated Circular Clock floating over the 3D body */}
                <div style={{ position: 'relative', zIndex: 2, inlineSize: 204, blockSize: 204 }}>
                  <svg viewBox="0 0 200 200" style={{ inlineSize: 204, blockSize: 204 }}>
                    <defs>
                      <filter id="fsClockGlow" x="-30%" y="-30%" width="160%" height="160%">
                        <feGaussianBlur stdDeviation="4.5" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill="rgba(7, 11, 18, 0.24)"
                      stroke="rgba(255, 255, 255, 0.22)"
                      strokeWidth="12"
                    />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill="none"
                      stroke={dialColor}
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={dashOffset}
                      transform={`rotate(-90 ${cx} ${cy})`}
                      filter="url(#fsClockGlow)"
                      style={{ transition: 'stroke-dashoffset 450ms ease' }}
                    />
                    {dialProgress > 0.01 && (
                      <circle
                        cx={tipX}
                        cy={tipY}
                        r="7"
                        fill="#ffffff"
                        stroke={dialColor}
                        strokeWidth="3.5"
                      />
                    )}
                  </svg>

                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                    }}
                  >
                    <button
                      type="button"
                      onClick={isRest ? onToggleRestTimer : onToggleWorkoutTimer}
                      style={{
                        inlineSize: 40,
                        blockSize: 40,
                        borderRadius: 99,
                        border: 'none',
                        background: dialColor,
                        color: '#ffffff',
                        display: 'grid',
                        placeItems: 'center',
                        boxShadow: `0 6px 18px ${dialColor}66`,
                      }}
                    >
                      {isRunning ? <Pause size={17} /> : <Play size={17} />}
                    </button>
                    <div
                      className="mono"
                      style={{
                        fontSize: '2.1rem',
                        fontWeight: 800,
                        letterSpacing: '-0.03em',
                        lineHeight: 1,
                        color: '#ffffff',
                        textShadow: '0 2px 12px rgba(0,0,0,0.65)',
                      }}
                    >
                      {displayTime}
                    </div>
                    <div
                      style={{
                        fontSize: '0.72rem',
                        color: 'rgba(226, 232, 240, 0.9)',
                        fontWeight: 600,
                        textShadow: '0 1px 6px rgba(0,0,0,0.7)',
                      }}
                    >
                      {isRest ? 'Rest Seconds' : 'Minutes'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Rest Presets or Reset */}
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                {isRest ? (
                  [60, 90, 120].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      className="btn btn-sm mono"
                      style={{ borderRadius: 99, padding: '0.25rem 0.7rem' }}
                      onClick={() => onSetRestPreset(sec)}
                    >
                      {sec}s
                    </button>
                  ))
                ) : (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ fontSize: '0.74rem' }}
                    onClick={onResetWorkoutTimer}
                  >
                    <RotateCcw size={12} /> Reset Clock
                  </button>
                )}
              </div>
            </>
          ) : (
            <div style={{ inlineSize: '100%' }}>
              <Exercise3DViewer
                type={currentEx.animationType ?? 'squat'}
                sex={sex}
                label={currentEx.name}
                cue={currentEx.cue}
                size="large"
              />
            </div>
          )}

          {/* 3 Crisp Stat Pills Row (Dribbble Reference Style) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '0.5rem',
              inlineSize: '100%',
            }}
          >
            <div
              style={{
                padding: '0.55rem 0.5rem',
                borderRadius: 12,
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
              }}
            >
              <Flame size={13} color="#ea580c" />
              <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                ~{liveKcal} kcal
              </span>
            </div>
            <div
              style={{
                padding: '0.55rem 0.5rem',
                borderRadius: 12,
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
              }}
            >
              <Timer size={13} color="#16a34a" />
              <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                {formatClock(workoutElapsedSec)}
              </span>
            </div>
            <div
              style={{
                padding: '0.55rem 0.5rem',
                borderRadius: 12,
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
              }}
            >
              <Dumbbell size={13} color="#2563eb" />
              <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                {allDoneSets}/{allTotalSets} sets
              </span>
            </div>
          </div>
        </div>

        {/* Sets Progress & Tap-to-Complete Card (Same Page!) */}
        <div className="card" style={{ padding: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '0.55rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="badge badge-emerald"
                style={{ cursor: 'pointer' }}
                onClick={() => onBrowseMuscle(currentEx.primaryMuscle)}
              >
                {MUSCLES[currentEx.primaryMuscle].name}
              </button>
              <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                {exDoneSets}/{exTotalSets} sets done
              </span>
            </div>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ padding: '0.25rem 0.5rem', fontSize: '0.74rem' }}
              onClick={() => setEditingSets((v) => !v)}
            >
              <Pencil size={12} /> {editingSets ? 'Done' : 'Edit'}
            </button>
          </div>

          {/* Exercise Set Loading Line */}
          <div className="progress-track" style={{ blockSize: 6, marginBlockEnd: '0.75rem' }}>
            <div
              className="progress-fill"
              style={{ inlineSize: `${exPct}%`, background: '#22c55e' }}
            />
          </div>

          {/* Elegant Set Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, alignItems: 'center' }}>
            {currentEx.sets.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className={`set-pill mono ${s.completed ? 'done' : ''}`}
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                onClick={() => onToggleSetDone(currentEx.id, s.id, !s.completed)}
              >
                {s.completed && <Check size={13} />}
                <span>Set {idx + 1}</span>
                <span style={{ opacity: 0.82 }}>
                  {s.weightKg > 0 ? `${s.weightKg}kg × ${s.reps}` : `× ${s.reps}`}
                </span>
              </button>
            ))}
            <button
              type="button"
              className="set-pill"
              style={{ padding: '0.45rem 0.7rem' }}
              onClick={() => onAddSet(currentEx.id)}
              title="Add set"
            >
              <Plus size={13} />
            </button>
          </div>

          {/* Optional Inline Kg / Reps Editor */}
          {editingSets && (
            <div style={{ marginBlockStart: '0.75rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {currentEx.sets.map((s, idx) => (
                <div
                  key={s.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '38px 1fr 1fr 30px',
                    gap: 6,
                    alignItems: 'center',
                  }}
                >
                  <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    S{idx + 1}
                  </span>
                  <input
                    className="input mono"
                    style={{ padding: '0.35rem 0.5rem', fontSize: '0.8rem' }}
                    type="number"
                    step="2.5"
                    min="0"
                    value={s.weightKg}
                    onChange={(e) => onUpdateSet(currentEx.id, s.id, { weightKg: Number(e.target.value) })}
                  />
                  <input
                    className="input mono"
                    style={{ padding: '0.35rem 0.5rem', fontSize: '0.8rem' }}
                    type="number"
                    min="1"
                    value={s.reps}
                    onChange={(e) => onUpdateSet(currentEx.id, s.id, { reps: Number(e.target.value) })}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ padding: 2 }}
                    onClick={() => onRemoveSet(currentEx.id, s.id)}
                  >
                    <Trash2 size={13} color="#64748b" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Elegant Bottom Action Controls (Always on Same Page!) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: hasPrev ? 'auto 1fr' : '1fr', gap: '0.6rem' }}>
            {hasPrev && (
              <button
                type="button"
                className="btn"
                style={{
                  borderRadius: 9999,
                  padding: '0.8rem 1.1rem',
                  fontWeight: 600,
                }}
                onClick={handlePrev}
              >
                <ArrowLeft size={16} /> Prev
              </button>
            )}

            {hasNext ? (
              <button
                type="button"
                className="btn"
                style={{
                  borderRadius: 9999,
                  padding: '0.85rem 1.25rem',
                  background: exPct === 100 ? '#22c55e' : 'var(--btn-primary-bg)',
                  borderColor: exPct === 100 ? '#22c55e' : 'var(--btn-primary-bg)',
                  color: exPct === 100 ? '#ffffff' : 'var(--btn-primary-text)',
                  fontWeight: 700,
                  fontSize: '0.94rem',
                  boxShadow:
                    exPct === 100
                      ? '0 8px 22px rgba(34, 197, 94, 0.35)'
                      : '0 6px 18px rgba(15, 23, 42, 0.14)',
                }}
                onClick={handleNext}
              >
                Next: {nextEx?.name} <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                className="btn"
                style={{
                  borderRadius: 9999,
                  padding: '0.85rem 1.25rem',
                  background: '#22c55e',
                  borderColor: '#22c55e',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.94rem',
                  boxShadow: '0 8px 22px rgba(34, 197, 94, 0.38)',
                }}
                onClick={onFinishTraining}
              >
                <CheckCircle2 size={17} /> Finish Training for Today
              </button>
            )}
          </div>

          {hasNext && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{
                alignSelf: 'center',
                fontSize: '0.76rem',
                color: overallPct === 100 ? '#16a34a' : 'var(--text-muted)',
              }}
              onClick={onFinishTraining}
            >
              Finish Training for Today ({overallPct}% done)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
