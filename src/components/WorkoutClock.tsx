import { ArrowRight, CheckCircle2, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { MUSCLES } from '../data/anatomyData';
import type { BiologicalSex, WorkoutExercise } from '../types';
import { Exercise3DViewer } from './Exercise3DViewer';

interface WorkoutClockProps {
  selectedExercise: WorkoutExercise | null;
  sex: BiologicalSex;
  clockMode: 'workout' | 'rest';
  onModeChange: (mode: 'workout' | 'rest') => void;
  workoutElapsedSec: number;
  workoutRunning: boolean;
  onToggleWorkoutTimer: () => void;
  onResetWorkoutTimer: () => void;
  estimatedMin: number;
  restSeconds: number;
  restMax: number;
  restRunning: boolean;
  onToggleRestTimer: () => void;
  onSetRestPreset: (sec: number) => void;
  hasNextExercise?: boolean;
  nextExerciseName?: string;
  onNextExercise?: () => void;
  onFinishTraining?: () => void;
  onExpand3D?: () => void;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function WorkoutClock({
  selectedExercise,
  sex,
  clockMode,
  onModeChange,
  workoutElapsedSec,
  workoutRunning,
  onToggleWorkoutTimer,
  onResetWorkoutTimer,
  estimatedMin,
  restSeconds,
  restMax,
  restRunning,
  onToggleRestTimer,
  onSetRestPreset,
  hasNextExercise,
  nextExerciseName,
  onNextExercise,
  onFinishTraining,
  onExpand3D,
}: WorkoutClockProps) {
  const isRest = clockMode === 'rest';
  const targetWorkoutSec = Math.max(60, estimatedMin * 60);

  const progress = isRest
    ? restMax > 0
      ? restSeconds / restMax
      : 0
    : Math.min(1, workoutElapsedSec / targetWorkoutSec);

  const isRunning = isRest ? restRunning : workoutRunning;
  const displayTime = isRest ? formatClock(restSeconds) : formatClock(workoutElapsedSec);
  const accentColor = isRest
    ? restSeconds === 0
      ? '#e11d48'
      : '#2563eb'
    : '#22c55e';

  const r = 74;
  const cx = 92;
  const cy = 92;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - progress);
  const angleRad = (progress * 360 - 90) * (Math.PI / 180);
  const tipX = cx + r * Math.cos(angleRad);
  const tipY = cy + r * Math.sin(angleRad);

  const doneSets = selectedExercise
    ? selectedExercise.sets.filter((s) => s.completed).length
    : 0;
  const totalSets = selectedExercise ? selectedExercise.sets.length : 0;

  return (
    <div
      style={{
        padding: '1rem',
        borderRadius: 16,
        background: 'var(--bg-surface)',
        border: '1.5px solid var(--border-subtle)',
        marginBlockEnd: '0.9rem',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
        gap: '1rem',
        alignItems: 'center',
      }}
    >
      {/* Left: Big Animated Circular Clock Dial */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem' }}>
        <div className="segmented">
          <button
            type="button"
            className={!isRest ? 'active' : ''}
            onClick={() => onModeChange('workout')}
          >
            Full Workout
          </button>
          <button
            type="button"
            className={isRest ? 'active' : ''}
            onClick={() => onModeChange('rest')}
          >
            Rest Timer
          </button>
        </div>

        <div style={{ position: 'relative', inlineSize: 184, blockSize: 184 }}>
          <svg viewBox="0 0 184 184" style={{ inlineSize: 184, blockSize: 184 }}>
            <defs>
              <filter id="clockGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Background Ring Track */}
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke="var(--border-subtle)"
              strokeWidth="12"
            />

            {/* Animated Sweeping Progress Ring */}
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={accentColor}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${cx} ${cy})`}
              filter="url(#clockGlow)"
              style={{ transition: 'stroke-dashoffset 450ms ease' }}
            />

            {/* Glowing Moving Tip Dot */}
            {progress > 0.01 && (
              <circle
                cx={tipX}
                cy={tipY}
                r="6.5"
                fill="#ffffff"
                stroke={accentColor}
                strokeWidth="3.5"
              />
            )}
          </svg>

          {/* Center Dial Controls & Big Readout */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
            }}
          >
            <button
              type="button"
              onClick={isRest ? onToggleRestTimer : onToggleWorkoutTimer}
              style={{
                inlineSize: 34,
                blockSize: 34,
                borderRadius: 99,
                border: 'none',
                background: accentColor,
                color: '#ffffff',
                display: 'grid',
                placeItems: 'center',
                boxShadow: `0 4px 14px ${accentColor}55`,
              }}
              title={isRunning ? 'Pause timer' : 'Start timer'}
            >
              {isRunning ? <Pause size={15} /> : <Play size={15} />}
            </button>

            <div
              className="mono"
              style={{
                fontSize: '1.8rem',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                lineHeight: 1.05,
                marginBlockStart: 2,
              }}
            >
              {displayTime}
            </div>

            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              {isRest ? 'REST COUNTDOWN' : `OF ~${estimatedMin} MIN`}
            </div>
          </div>
        </div>

        {/* Quick Presets / Reset */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap', justifyContent: 'center' }}>
          {isRest ? (
            [60, 90, 120].map((sec) => (
              <button
                key={sec}
                type="button"
                className="btn btn-sm mono"
                style={{ padding: '0.24rem 0.55rem', fontSize: '0.72rem' }}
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
              <RotateCcw size={12} /> Reset Workout Clock
            </button>
          )}
        </div>
      </div>

      {/* Right: Currently Selected Exercise Spotlight */}
      {selectedExercise && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
            padding: '0.85rem',
            borderRadius: 14,
            background: 'var(--bg-modal)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
            <span className="badge badge-emerald">
              <Timer size={11} /> SELECTED EXERCISE
            </span>
            <span className="badge badge-slate mono">
              {doneSets}/{totalSets} sets · Total {formatClock(workoutElapsedSec)}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <Exercise3DViewer
              type={selectedExercise.animationType ?? 'squat'}
              sex={sex}
              label={selectedExercise.name}
              onExpand={onExpand3D}
            />
            <div style={{ flex: 1, minInlineSize: 130 }}>
              <div style={{ fontWeight: 700, fontSize: '1.02rem', fontFamily: 'var(--font-display)' }}>
                {selectedExercise.name}
              </div>
              <div style={{ marginBlock: '0.35rem' }}>
                <span className="badge badge-cyan">{MUSCLES[selectedExercise.primaryMuscle].name}</span>
              </div>
              {selectedExercise.cue && (
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {selectedExercise.cue}
                </div>
              )}
            </div>
          </div>

          {/* Contextual Next Exercise / Finish Training Action when all sets done */}
          {totalSets > 0 && doneSets >= totalSets && (
            <div style={{ marginBlockStart: 2 }}>
              {hasNextExercise && onNextExercise ? (
                <button
                  type="button"
                  className="btn"
                  style={{
                    inlineSize: '100%',
                    background: '#22c55e',
                    borderColor: '#22c55e',
                    color: '#ffffff',
                    fontWeight: 700,
                  }}
                  onClick={onNextExercise}
                >
                  Next Workout: {nextExerciseName} <ArrowRight size={15} />
                </button>
              ) : (
                onFinishTraining && (
                  <button
                    type="button"
                    className="btn"
                    style={{
                      inlineSize: '100%',
                      background: '#22c55e',
                      borderColor: '#22c55e',
                      color: '#ffffff',
                      fontWeight: 700,
                    }}
                    onClick={onFinishTraining}
                  >
                    <CheckCircle2 size={16} /> Finish Training for Today
                  </button>
                )
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
