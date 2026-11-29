import { useState } from 'react';
import { Plus, RefreshCw, X } from 'lucide-react';
import { EXERCISE_LIBRARY, MUSCLES } from '../data/anatomyData';
import type { ExercisePreset, MuscleGroupId, UserProfile, WorkoutLocation } from '../types';
import { Exercise3DViewer } from './Exercise3DViewer';

interface MuscleExerciseModalProps {
  muscleId: MuscleGroupId;
  profile: UserProfile;
  mode: 'browse' | 'replace';
  replacingName?: string;
  initialLocation?: WorkoutLocation | 'all';
  onSelectExercise: (preset: ExercisePreset) => void;
  onClose: () => void;
}

export function MuscleExerciseModal({
  muscleId,
  profile,
  mode,
  replacingName,
  initialLocation = 'all',
  onSelectExercise,
  onClose,
}: MuscleExerciseModalProps) {
  const [locFilter, setLocFilter] = useState<WorkoutLocation | 'all'>(initialLocation);
  const [stageOnly, setStageOnly] = useState(true);

  const muscle = MUSCLES[muscleId];

  const matchingExercises = EXERCISE_LIBRARY.filter((ex) => {
    const hitsMuscle = ex.primaryMuscle === muscleId || ex.secondaryMuscles.includes(muscleId);
    if (!hitsMuscle) return false;
    if (replacingName && ex.name.toLowerCase() === replacingName.toLowerCase()) return false;
    if (stageOnly && !ex.stages.includes(profile.experience)) return false;
    if (locFilter !== 'all' && !ex.locations.includes(locFilter)) return false;
    return true;
  }).sort((a, b) => {
    // Primary muscle exercises first
    const aPrim = a.primaryMuscle === muscleId ? 0 : 1;
    const bPrim = b.primaryMuscle === muscleId ? 0 : 1;
    return aPrim - bPrim;
  });

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        background: 'rgba(2, 6, 23, 0.82)',
        backdropFilter: 'blur(8px)',
        display: 'grid',
        placeItems: 'center',
        padding: '1rem',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="card"
        style={{
          inlineSize: '100%',
          maxInlineSize: 780,
          maxBlockSize: '90dvb',
          overflowY: 'auto',
          background: 'var(--bg-modal)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              <span className="badge badge-emerald">{muscle.name}</span>
              <span className="badge badge-cyan" style={{ textTransform: 'capitalize' }}>
                {profile.experience} Stage
              </span>
            </div>
            <h3 className="card-title" style={{ fontSize: '1.18rem', marginBlockStart: '0.35rem' }}>
              {mode === 'replace'
                ? `Replace “${replacingName}”`
                : `Workouts for ${muscle.name}`}
            </h3>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Quick Filter Bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            marginBlockEnd: '1rem',
          }}
        >
          <div className="segmented">
            {(['all', 'home', 'outdoor', 'gym'] as const).map((loc) => (
              <button
                key={loc}
                type="button"
                className={locFilter === loc ? 'active' : ''}
                onClick={() => setLocFilter(loc)}
                style={{ textTransform: 'capitalize' }}
              >
                {loc === 'all' ? 'All Places' : loc === 'home' ? 'At Home' : loc === 'gym' ? 'In Gym' : 'Outdoor'}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setStageOnly((s) => !s)}
            style={{
              background: stageOnly ? 'rgba(16,185,129,0.16)' : 'var(--bg-surface)',
              borderColor: stageOnly ? '#10b981' : 'var(--border-subtle)',
              color: stageOnly ? '#6ee7b7' : 'var(--text-secondary)',
            }}
          >
            {stageOnly ? `Showing ${profile.experience} stage` : 'Showing all stages'}
          </button>
        </div>

        {/* Exercise List with 3D Previews */}
        {matchingExercises.length === 0 ? (
          <div
            style={{
              padding: '2rem 1rem',
              textAlign: 'center',
              borderRadius: 12,
              border: '1px dashed var(--border-strong)',
              color: 'var(--text-secondary)',
            }}
          >
            No exercises match this filter. Try switching to <strong>All Places</strong> or turning off the stage filter.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '0.8rem' }}>
            {matchingExercises.map((ex) => {
              const isPrimary = ex.primaryMuscle === muscleId;
              return (
                <div
                  key={ex.id}
                  style={{
                    display: 'flex',
                    gap: '0.85rem',
                    padding: '0.8rem',
                    borderRadius: 12,
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    alignItems: 'center',
                  }}
                >
                  <Exercise3DViewer type={ex.animationType} sex={profile.sex} label={ex.name} />
                  <div style={{ flex: 1, minInlineSize: 0, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{ex.name}</div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      <span className={`badge ${isPrimary ? 'badge-emerald' : 'badge-slate'}`}>
                        {isPrimary ? 'Primary' : 'Secondary'}
                      </span>
                      <span className="badge badge-slate mono">
                        {ex.defaultSets}×{ex.defaultReps}
                      </span>
                      <span className="badge badge-cyan" style={{ fontSize: '0.68rem' }}>
                        {ex.equipment}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>
                      {ex.cue}
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ alignSelf: 'flex-start', marginBlockStart: 2 }}
                      onClick={() => {
                        onSelectExercise(ex);
                        onClose();
                      }}
                    >
                      {mode === 'replace' ? (
                        <>
                          <RefreshCw size={13} /> Replace With This
                        </>
                      ) : (
                        <>
                          <Plus size={13} /> Add to Workout
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
