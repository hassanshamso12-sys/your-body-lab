import { useState } from 'react';
import {
  Activity,
  Dumbbell,
  Info,
  Plus,
  RotateCw,
  ShieldCheck,
} from 'lucide-react';
import { EXERCISE_LIBRARY, MUSCLES, MUSCLE_LIST } from '../data/anatomyData';
import type { MuscleFatigueInfo } from '../data/initialState';
import type { ExercisePreset, MuscleGroupId, UserProfile, WorkoutLocation } from '../types';
import { Exercise3DViewer } from './Exercise3DViewer';

interface AnatomyMapProps {
  profile?: UserProfile;
  recovery: Record<MuscleGroupId, MuscleFatigueInfo>;
  selectedMuscle: MuscleGroupId;
  onSelectMuscle: (m: MuscleGroupId) => void;
  onQuickAddExercise?: (preset: ExercisePreset) => void;
  compact?: boolean;
}

function getMuscleFill(
  muscleId: MuscleGroupId,
  selected: MuscleGroupId,
  mode: 'heatmap' | 'explorer',
  info: MuscleFatigueInfo
): string {
  if (mode === 'explorer') {
    return muscleId === selected ? '#22d3ee' : '#243247';
  }
  switch (info.status) {
    case 'peak':
      return '#f43f5e';
    case 'trained':
      return '#f59e0b';
    case 'recovering':
      return '#22d3ee';
    case 'fresh':
    default:
      return '#10b981';
  }
}

export function AnatomyMap({
  profile,
  recovery,
  selectedMuscle,
  onSelectMuscle,
  onQuickAddExercise,
  compact = false,
}: AnatomyMapProps) {
  const [viewMode, setViewMode] = useState<'dual' | 'front' | 'back'>(compact ? 'front' : 'dual');
  const [colorMode, setColorMode] = useState<'heatmap' | 'explorer'>('heatmap');
  const [hoveredMuscle, setHoveredMuscle] = useState<MuscleGroupId | null>(null);
  const [locFilter, setLocFilter] = useState<WorkoutLocation | 'all'>('all');

  const stage = profile?.experience ?? 'intermediate';
  const sex = profile?.sex ?? 'male';

  const activeMuscleId = hoveredMuscle ?? selectedMuscle;
  const muscle = MUSCLES[activeMuscleId];
  const muscleRecovery = recovery[activeMuscleId];
  const recommendedExercises = EXERCISE_LIBRARY.filter((ex) => {
    const hits = ex.primaryMuscle === activeMuscleId || ex.secondaryMuscles.includes(activeMuscleId);
    if (!hits) return false;
    if (!ex.stages.includes(stage)) return false;
    if (locFilter !== 'all' && !ex.locations.includes(locFilter)) return false;
    return true;
  }).sort((a, b) => (a.primaryMuscle === activeMuscleId ? -1 : b.primaryMuscle === activeMuscleId ? 1 : 0));

  const fillFor = (id: MuscleGroupId) =>
    getMuscleFill(id, selectedMuscle, colorMode, recovery[id]);

  const pathProps = (id: MuscleGroupId) => ({
    className: `muscle-path ${selectedMuscle === id ? 'selected' : ''}`,
    fill: fillFor(id),
    fillOpacity: colorMode === 'heatmap' ? (recovery[id].status === 'fresh' ? 0.55 : 0.85) : 0.88,
    onClick: () => onSelectMuscle(id),
    onMouseEnter: () => setHoveredMuscle(id),
    onMouseLeave: () => setHoveredMuscle(null),
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': MUSCLES[id].name,
  });

  const renderFrontSvg = () => (
    <svg viewBox="0 0 240 460" style={{ inlineSize: '100%', maxInlineSize: compact ? 210 : 250, marginInline: 'auto' }}>
      {/* Subtle lab silhouette */}
      <g fill="#e2e8f0" stroke="rgba(15,23,42,0.22)" strokeWidth="1.2">
        <ellipse cx="120" cy="36" rx="20" ry="24" />
        <rect x="109" y="58" width="22" height="16" rx="6" />
        <path d="M74,80 Q120,68 166,80 L176,158 L160,235 L80,235 L64,158 Z" />
        {/* Hands & feet outlines */}
        <ellipse cx="38" cy="242" rx="9" ry="14" />
        <ellipse cx="202" cy="242" rx="9" ry="14" />
        <ellipse cx="92" cy="438" rx="13" ry="10" />
        <ellipse cx="148" cy="438" rx="13" ry="10" />
      </g>

      {/* Traps (front upper) */}
      <path {...pathProps('traps')} d="M98,68 L111,64 L110,80 L84,84 Z" />
      <path {...pathProps('traps')} d="M142,68 L129,64 L130,80 L156,84 Z" />

      {/* Chest */}
      <path {...pathProps('chest')} d="M84,88 Q102,82 118,90 L118,132 Q98,136 80,124 Z" />
      <path {...pathProps('chest')} d="M156,88 Q138,82 122,90 L122,132 Q142,136 160,124 Z" />

      {/* Front Delts */}
      <path {...pathProps('front-delts')} d="M72,84 Q82,82 86,96 L80,118 Q68,112 66,98 Z" />
      <path {...pathProps('front-delts')} d="M168,84 Q158,82 154,96 L160,118 Q172,112 174,98 Z" />

      {/* Side Delts */}
      <path {...pathProps('side-delts')} d="M62,88 Q68,82 72,88 L66,118 Q56,112 58,96 Z" />
      <path {...pathProps('side-delts')} d="M178,88 Q172,82 168,88 L174,118 Q184,112 182,96 Z" />

      {/* Biceps */}
      <path {...pathProps('biceps')} d="M58,120 L74,122 L69,168 L51,164 Z" />
      <path {...pathProps('biceps')} d="M182,120 L166,122 L171,168 L189,164 Z" />

      {/* Forearms */}
      <path {...pathProps('forearms')} d="M50,170 L67,172 L52,226 L37,222 Z" />
      <path {...pathProps('forearms')} d="M190,170 L173,172 L188,226 L203,222 Z" />

      {/* Abs */}
      <rect {...pathProps('abs')} x="103" y="138" width="15" height="18" rx="4" />
      <rect {...pathProps('abs')} x="122" y="138" width="15" height="18" rx="4" />
      <rect {...pathProps('abs')} x="103" y="160" width="15" height="18" rx="4" />
      <rect {...pathProps('abs')} x="122" y="160" width="15" height="18" rx="4" />
      <rect {...pathProps('abs')} x="104" y="182" width="14" height="18" rx="4" />
      <rect {...pathProps('abs')} x="122" y="182" width="14" height="18" rx="4" />
      <path {...pathProps('abs')} d="M106,204 L134,204 L126,226 L114,226 Z" />

      {/* Obliques */}
      <path {...pathProps('obliques')} d="M84,136 L100,140 L100,206 L84,196 Z" />
      <path {...pathProps('obliques')} d="M156,136 L140,140 L140,206 L156,196 Z" />

      {/* Quads */}
      <path {...pathProps('quads')} d="M82,232 L114,236 L112,326 L86,324 Q74,280 82,232 Z" />
      <path {...pathProps('quads')} d="M158,232 L126,236 L128,326 L154,324 Q166,280 158,232 Z" />

      {/* Calves (front view tibial/gastroc silhouette) */}
      <path {...pathProps('calves')} d="M86,338 L108,338 L104,422 L88,422 Q78,380 86,338 Z" />
      <path {...pathProps('calves')} d="M154,338 L132,338 L136,422 L152,422 Q162,380 154,338 Z" />

      <text x="120" y="454" textAnchor="middle" fill="#64748b" fontSize="11" fontWeight="600" letterSpacing="1.6">
        ANTERIOR (FRONT)
      </text>
    </svg>
  );

  const renderBackSvg = () => (
    <svg viewBox="0 0 240 460" style={{ inlineSize: '100%', maxInlineSize: compact ? 210 : 250, marginInline: 'auto' }}>
      <g fill="#e2e8f0" stroke="rgba(15,23,42,0.22)" strokeWidth="1.2">
        <ellipse cx="120" cy="36" rx="20" ry="24" />
        <rect x="109" y="58" width="22" height="16" rx="6" />
        <path d="M74,80 Q120,68 166,80 L176,158 L160,235 L80,235 L64,158 Z" />
        <ellipse cx="38" cy="242" rx="9" ry="14" />
        <ellipse cx="202" cy="242" rx="9" ry="14" />
        <ellipse cx="92" cy="438" rx="13" ry="10" />
        <ellipse cx="148" cy="438" rx="13" ry="10" />
      </g>

      {/* Traps */}
      <path {...pathProps('traps')} d="M108,64 L132,64 L152,86 L120,120 L88,86 Z" />

      {/* Rear Delts */}
      <path {...pathProps('rear-delts')} d="M68,84 L86,88 L82,116 L62,112 Z" />
      <path {...pathProps('rear-delts')} d="M172,84 L154,88 L158,116 L178,112 Z" />

      {/* Side Delts (edge) */}
      <path {...pathProps('side-delts')} d="M58,88 L67,86 L62,116 L54,110 Z" />
      <path {...pathProps('side-delts')} d="M182,88 L173,86 L178,116 L186,110 Z" />

      {/* Upper Back (Rhomboids / Mid-Traps) */}
      <path {...pathProps('upper-back')} d="M90,94 L118,122 L118,150 L92,140 Z" />
      <path {...pathProps('upper-back')} d="M150,94 L122,122 L122,150 L148,140 Z" />

      {/* Lats */}
      <path {...pathProps('lats')} d="M76,120 L92,144 L106,184 L84,186 L72,148 Z" />
      <path {...pathProps('lats')} d="M164,120 L148,144 L134,184 L156,186 L168,148 Z" />

      {/* Lower Back */}
      <path {...pathProps('lower-back')} d="M106,156 L134,156 L138,204 L102,204 Z" />

      {/* Triceps */}
      <path {...pathProps('triceps')} d="M56,118 L74,120 L68,168 L50,164 Z" />
      <path {...pathProps('triceps')} d="M184,118 L166,120 L172,168 L190,164 Z" />

      {/* Forearms */}
      <path {...pathProps('forearms')} d="M49,170 L66,172 L52,226 L37,222 Z" />
      <path {...pathProps('forearms')} d="M191,170 L174,172 L188,226 L203,222 Z" />

      {/* Glutes */}
      <path {...pathProps('glutes')} d="M84,208 L118,208 L118,256 Q94,262 80,240 Z" />
      <path {...pathProps('glutes')} d="M156,208 L122,208 L122,256 Q146,262 160,240 Z" />

      {/* Hamstrings */}
      <path {...pathProps('hamstrings')} d="M82,258 L116,260 L112,330 L86,328 Z" />
      <path {...pathProps('hamstrings')} d="M158,258 L124,260 L128,330 L154,328 Z" />

      {/* Calves */}
      <path {...pathProps('calves')} d="M84,338 L110,338 L104,422 L88,422 Q76,374 84,338 Z" />
      <path {...pathProps('calves')} d="M156,338 L130,338 L136,422 L152,422 Q164,374 156,338 Z" />

      <text x="120" y="454" textAnchor="middle" fill="#64748b" fontSize="11" fontWeight="600" letterSpacing="1.6">
        POSTERIOR (BACK)
      </text>
    </svg>
  );

  if (compact) {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '0.75rem' }}>
          <div className="segmented">
            <button className={viewMode === 'front' ? 'active' : ''} onClick={() => setViewMode('front')}>
              Front
            </button>
            <button className={viewMode === 'back' ? 'active' : ''} onClick={() => setViewMode('back')}>
              Back
            </button>
          </div>
          <span className="badge badge-cyan">{muscle.name} · {muscleRecovery.recoveryPct}%</span>
        </div>
        {viewMode === 'back' ? renderBackSvg() : renderFrontSvg()}
      </div>
    );
  }

  return (
    <div className="grid-anatomy">
      {/* Interactive Body Canvas */}
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <div className="segmented">
              <button className={viewMode === 'dual' ? 'active' : ''} onClick={() => setViewMode('dual')}>
                Dual View
              </button>
              <button className={viewMode === 'front' ? 'active' : ''} onClick={() => setViewMode('front')}>
                Front
              </button>
              <button className={viewMode === 'back' ? 'active' : ''} onClick={() => setViewMode('back')}>
                Back
              </button>
            </div>
            <div className="segmented">
              <button className={colorMode === 'heatmap' ? 'active' : ''} onClick={() => setColorMode('heatmap')}>
                Recovery Heatmap
              </button>
              <button className={colorMode === 'explorer' ? 'active' : ''} onClick={() => setColorMode('explorer')}>
                Anatomy Focus
              </button>
            </div>
          </div>

          <button
            className="btn btn-sm"
            onClick={() => setViewMode((v) => (v === 'front' ? 'back' : 'front'))}
            title="Flip anatomy view"
          >
            <RotateCw size={14} /> Flip
          </button>
        </div>

        {/* SVG Display */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: viewMode === 'dual' ? 'repeat(auto-fit, minmax(220px, 1fr))' : '1fr',
            gap: '1rem',
            paddingBlock: '0.5rem 1rem',
            alignItems: 'center',
          }}
        >
          {(viewMode === 'dual' || viewMode === 'front') && renderFrontSvg()}
          {(viewMode === 'dual' || viewMode === 'back') && renderBackSvg()}
        </div>

        {/* Legend */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            paddingBlockStart: '0.9rem',
            borderBlockStart: '1px solid var(--border-subtle)',
            fontSize: '0.78rem',
            color: 'var(--text-secondary)',
          }}
        >
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ inlineSize: 10, blockSize: 10, borderRadius: 99, background: '#10b981' }} />
              Fresh (90–100%)
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ inlineSize: 10, blockSize: 10, borderRadius: 99, background: '#22d3ee' }} />
              Recovering (68–89%)
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ inlineSize: 10, blockSize: 10, borderRadius: 99, background: '#f59e0b' }} />
              Trained (40–67%)
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ inlineSize: 10, blockSize: 10, borderRadius: 99, background: '#f43f5e' }} />
              Peak Load (&lt;40%)
            </span>
          </div>
          <span>Click any muscle to inspect</span>
        </div>

        {/* Quick Muscle Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBlockStart: '1rem' }}>
          {MUSCLE_LIST.map((m) => (
            <button
              key={m.id}
              onClick={() => onSelectMuscle(m.id)}
              className="btn btn-sm"
              style={{
                background: selectedMuscle === m.id ? 'rgba(34,211,238,0.18)' : 'rgba(15,23,42,0.6)',
                borderColor: selectedMuscle === m.id ? 'rgba(34,211,238,0.55)' : 'var(--border-subtle)',
                color: selectedMuscle === m.id ? '#67e8f9' : 'var(--text-secondary)',
              }}
            >
              {m.name}
            </button>
          ))}
        </div>
      </div>

      {/* Muscle Telemetry Inspector */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
            <div>
              <span className="badge badge-slate" style={{ marginBlockEnd: '0.5rem' }}>
                {muscle.region}
              </span>
              <h3 className="page-title" style={{ fontSize: '1.45rem' }}>
                {muscle.name}
              </h3>
              <p style={{ margin: '0.2rem 0 0', color: 'var(--accent-cyan)', fontSize: '0.86rem', fontStyle: 'italic' }}>
                {muscle.scientificName}
              </p>
            </div>
            <div style={{ textAlign: 'end' }}>
              <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 700, color: fillFor(muscle.id) }}>
                {muscleRecovery.recoveryPct}%
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Readiness</div>
            </div>
          </div>

          <div className="progress-track" style={{ marginBlock: '0.9rem' }}>
            <div
              className="progress-fill"
              style={{
                inlineSize: `${muscleRecovery.recoveryPct}%`,
                background: fillFor(muscle.id),
              }}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '0.6rem',
              marginBlockEnd: '1rem',
            }}
          >
            <div style={{ padding: '0.65rem', borderRadius: 10, background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>7d Volume</div>
              <div className="mono" style={{ fontSize: '1rem', fontWeight: 600, marginBlockStart: 2 }}>
                {muscleRecovery.recentSets} sets
              </div>
            </div>
            <div style={{ padding: '0.65rem', borderRadius: 10, background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Last Hit</div>
              <div className="mono" style={{ fontSize: '1rem', fontWeight: 600, marginBlockStart: 2 }}>
                {muscleRecovery.lastTrainedDaysAgo === null
                  ? '—'
                  : muscleRecovery.lastTrainedDaysAgo === 0
                  ? 'Today'
                  : `${muscleRecovery.lastTrainedDaysAgo}d ago`}
              </div>
            </div>
            <div style={{ padding: '0.65rem', borderRadius: 10, background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Recovery</div>
              <div className="mono" style={{ fontSize: '1rem', fontWeight: 600, marginBlockStart: 2 }}>
                {muscle.recoveryHours}h
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.88rem' }}>
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
              <Info size={16} color="#22d3ee" style={{ flexShrink: 0, marginBlockStart: 2 }} />
              <div>
                <div style={{ fontWeight: 600, marginBlockEnd: 2 }}>Biomechanical Function</div>
                <div style={{ color: 'var(--text-secondary)', lineHeight: 1.45 }}>{muscle.functionSummary}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
              <ShieldCheck size={16} color="#10b981" style={{ flexShrink: 0, marginBlockStart: 2 }} />
              <div>
                <div style={{ fontWeight: 600, marginBlockEnd: 2 }}>Mobility & Recovery Cue</div>
                <div style={{ color: 'var(--text-secondary)', lineHeight: 1.45 }}>{muscle.mobilityTip}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Target Exercises for Selected Muscle */}
        <div className="card">
          <div className="card-header" style={{ flexWrap: 'wrap' }}>
            <h4 className="card-title">
              <Dumbbell size={17} color="#22d3ee" />
              {muscle.name} Workouts ({stage})
            </h4>
            <span className="badge badge-emerald mono">
              {recommendedExercises.length} available
            </span>
          </div>

          <div className="segmented" style={{ marginBlockEnd: '0.8rem' }}>
            {(['all', 'home', 'outdoor', 'gym'] as const).map((loc) => (
              <button
                key={loc}
                type="button"
                className={locFilter === loc ? 'active' : ''}
                onClick={() => setLocFilter(loc)}
              >
                {loc === 'all' ? 'All' : loc === 'home' ? 'Home' : loc === 'outdoor' ? 'Outdoor' : 'Gym'}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {recommendedExercises.length === 0 ? (
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', paddingBlock: '0.5rem' }}>
                No exercises for this filter — switch to <strong>All</strong>.
              </div>
            ) : (
              recommendedExercises.map((ex) => {
                const isPrimary = ex.primaryMuscle === activeMuscleId;
                return (
                  <div
                    key={ex.id}
                    style={{
                      padding: '0.75rem',
                      borderRadius: 12,
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      gap: '0.8rem',
                      alignItems: 'center',
                    }}
                  >
                    <Exercise3DViewer type={ex.animationType} sex={sex} label={ex.name} />
                    <div style={{ flex: 1, minInlineSize: 0, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{ex.name}</div>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        <span className={`badge ${isPrimary ? 'badge-emerald' : 'badge-slate'}`}>
                          {isPrimary ? 'Primary' : 'Synergist'}
                        </span>
                        <span className="badge badge-slate mono">
                          {ex.defaultSets}×{ex.defaultReps}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>
                        {ex.cue}
                      </div>
                      {onQuickAddExercise && (
                        <button
                          className="btn btn-primary btn-sm"
                          style={{ alignSelf: 'flex-start', marginBlockStart: 2 }}
                          onClick={() => onQuickAddExercise(ex)}
                        >
                          <Plus size={13} /> Add to Workout
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '0.9rem 1.1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            background: 'rgba(16, 185, 129, 0.08)',
            borderColor: 'rgba(16, 185, 129, 0.25)',
          }}
        >
          <Activity size={18} color="#10b981" style={{ flexShrink: 0 }} />
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
            Heatmap updates live from your logged workouts in the <strong style={{ color: 'var(--text-primary)' }}>Workouts</strong> tab.
          </div>
        </div>
      </div>
    </div>
  );
}
