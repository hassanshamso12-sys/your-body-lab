import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  Home,
  Maximize2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Trees,
  Trophy,
  X,
} from 'lucide-react';
import { EXERCISE_LIBRARY, MUSCLES } from '../data/anatomyData';
import { formatISODate, type MuscleFatigueInfo } from '../data/initialState';
import {
  computeTargetProgress,
  FOCUS_META,
  getSmartDailyPlans,
  GOAL_META,
  LOCATION_EQUIPMENT_OPTIONS,
} from '../data/smartCoach';
import { LOCATION_META } from '../data/workoutPrograms';
import type {
  ActiveWorkoutDraft,
  AnimationType,
  EquipmentId,
  ExercisePreset,
  MeasurementEntry,
  MuscleGroupId,
  UserProfile,
  WorkoutExercise,
  WorkoutLocation,
  WorkoutSession,
} from '../types';
import { ActiveWorkoutFullscreen } from './ActiveWorkoutFullscreen';
import { Exercise3DViewer } from './Exercise3DViewer';
import { MiniMuscleMap } from './MiniMuscleMap';
import { MuscleExerciseModal } from './MuscleExerciseModal';
import { WorkoutClock } from './WorkoutClock';

interface WorkoutTrackerProps {
  profile: UserProfile;
  recovery: Record<MuscleGroupId, MuscleFatigueInfo>;
  onOpenProfile: () => void;
  workouts: WorkoutSession[];
  latestMeasurement?: MeasurementEntry;
  onQuickBodyCheckIn: (weightKg: number, bodyFatPct: number) => void;
  programProgress: Record<WorkoutLocation, number>;
  equipmentByLocation: Record<WorkoutLocation, EquipmentId[]>;
  onToggleEquipment: (loc: WorkoutLocation, eq: EquipmentId) => void;
  activeDraft: ActiveWorkoutDraft | null;
  onDraftChange: (draft: ActiveWorkoutDraft | null) => void;
  onSaveWorkout: (session: WorkoutSession) => void;
  onDeleteWorkout: (id: string) => void;
  onSelectMuscle?: (m: MuscleGroupId) => void;
}

export function calcSessionVolume(session: Pick<WorkoutSession, 'exercises'>): number {
  let total = 0;
  for (const ex of session.exercises) {
    for (const s of ex.sets) {
      if (s.completed) {
        total += (s.weightKg > 0 ? s.weightKg : 1) * s.reps;
      }
    }
  }
  return Math.round(total);
}

function getTargetedMuscles(exercises: { primaryMuscle: MuscleGroupId; secondaryMuscles: MuscleGroupId[] }[]) {
  const primary = Array.from(new Set(exercises.map((e) => e.primaryMuscle)));
  const secondary = Array.from(new Set(exercises.flatMap((e) => e.secondaryMuscles))).filter(
    (m) => !primary.includes(m)
  );
  return { primary, secondary };
}

function guessAnimationType(preset: ExercisePreset): AnimationType {
  if (preset.animationType) return preset.animationType;
  const n = preset.name.toLowerCase();
  if (n.includes('squat')) return 'squat';
  if (n.includes('pull-up') || n.includes('pulldown')) return 'pullup';
  if (n.includes('row')) return 'row';
  if (n.includes('deadlift') || n.includes('hinge') || n.includes('thrust')) return 'hinge';
  if (n.includes('curl')) return 'curl';
  if (n.includes('lateral') || n.includes('face pull')) return 'raise';
  if (n.includes('calf')) return 'calf-raise';
  if (n.includes('leg raise')) return 'leg-raise';
  if (n.includes('lunge') || n.includes('split')) return 'lunge';
  if (n.includes('dip')) return 'dip';
  return 'press';
}

const LOCATION_ICONS: Record<WorkoutLocation, typeof Home> = {
  home: Home,
  outdoor: Trees,
  gym: Building2,
};

export function WorkoutTracker({
  profile,
  recovery,
  onOpenProfile,
  workouts,
  latestMeasurement,
  onQuickBodyCheckIn,
  equipmentByLocation,
  onToggleEquipment,
  activeDraft,
  onDraftChange,
  onSaveWorkout,
  onDeleteWorkout,
  onSelectMuscle,
}: WorkoutTrackerProps) {
  const [selectedLocation, setSelectedLocation] = useState<WorkoutLocation>(
    profile.preferredLocation || 'home'
  );
  const [selectedPlanIdx, setSelectedPlanIdx] = useState<number>(0);
  const [completionBanner, setCompletionBanner] = useState<string | null>(null);
  const [editingExerciseId, setEditingExerciseId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(
    Boolean(activeDraft && activeDraft.exercises.length > 0)
  );
  const [showPlanBrowser, setShowPlanBrowser] = useState<boolean>(false);
  const [checkInWeight, setCheckInWeight] = useState<number>(
    latestMeasurement?.weightKg ?? profile.weightKg
  );
  const [checkInBF, setCheckInBF] = useState<number>(
    latestMeasurement?.bodyFatPct ?? (profile.sex === 'female' ? 23 : 15)
  );
  const [checkInSaved, setCheckInSaved] = useState(false);

  const [workoutSummary, setWorkoutSummary] = useState<{
    title: string;
    totalTimeLabel: string;
    caloriesBurned: number;
    totalSets: number;
    totalVolumeKg: number;
    primaryMuscles: MuscleGroupId[];
    secondaryMuscles: MuscleGroupId[];
    nextUpText: string;
  } | null>(null);

  const recent7Cut = formatISODate(6);
  const workoutsThisWeekCount = Math.max(
    1,
    workouts.filter((w) => w.date >= recent7Cut).length
  );
  const targetProgress = computeTargetProgress(
    profile,
    latestMeasurement,
    workoutsThisWeekCount
  );

  const [expanded3D, setExpanded3D] = useState<{
    name: string;
    type: AnimationType;
    cue: string;
    muscle: string;
  } | null>(null);

  const [muscleModal, setMuscleModal] = useState<{
    muscleId: MuscleGroupId;
    mode: 'browse' | 'replace';
    replaceExerciseId?: string;
    replacingName?: string;
    initialLocation?: WorkoutLocation | 'all';
  } | null>(null);

  const [search, setSearch] = useState('');
  const [showLibrary, setShowLibrary] = useState(false);

  // Full Workout Timer + Rest Countdown Timer
  const goalRest = GOAL_META[profile.goal].restSeconds;
  const [clockMode, setClockMode] = useState<'workout' | 'rest'>('workout');
  const [workoutElapsedSec, setWorkoutElapsedSec] = useState(0);
  const [workoutRunning, setWorkoutRunning] = useState(true);
  const [selectedExId, setSelectedExId] = useState<string | null>(null);
  const [timerMax, setTimerMax] = useState(goalRest);
  const [restSeconds, setRestSeconds] = useState(goalRest);
  const [timerRunning, setTimerRunning] = useState(false);

  // Full workout stopwatch (ticks when active workout is open & running)
  const hasActiveDraft = Boolean(activeDraft && activeDraft.exercises.length > 0);
  useEffect(() => {
    if (!hasActiveDraft || !workoutRunning) return;
    const id = window.setInterval(() => {
      setWorkoutElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [hasActiveDraft, workoutRunning]);

  // Rest countdown timer
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRestSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setClockMode('workout');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const dailyPlansByLoc = useMemo(
    () => ({
      home: getSmartDailyPlans('home', profile, recovery, workouts.length, equipmentByLocation.home),
      outdoor: getSmartDailyPlans('outdoor', profile, recovery, workouts.length, equipmentByLocation.outdoor),
      gym: getSmartDailyPlans('gym', profile, recovery, workouts.length, equipmentByLocation.gym),
    }),
    [profile, recovery, workouts.length, equipmentByLocation]
  );

  const handleChooseLocation = (loc: WorkoutLocation) => {
    setSelectedLocation(loc);
    setSelectedPlanIdx(0);
    setCompletionBanner(null);
  };

  const handleStartRecommended = () => {
    const plan = dailyPlansByLoc[selectedLocation][selectedPlanIdx] ?? dailyPlansByLoc[selectedLocation][0];
    const loadedExercises: WorkoutExercise[] = plan.exercises.map((ex, idx) => ({
      id: `prog-ex-${Date.now()}-${idx}`,
      name: ex.name,
      primaryMuscle: ex.primaryMuscle,
      secondaryMuscles: ex.secondaryMuscles,
      animationType: ex.animationType,
      cue: `${ex.cue} (${ex.tempo})`,
      sets: Array.from({ length: ex.sets }, (_, sIdx) => ({
        id: `set-${Date.now()}-${idx}-${sIdx}`,
        weightKg: ex.defaultWeightKg,
        reps: ex.reps,
        completed: false,
      })),
    }));

    setTimerMax(plan.restSeconds);
    setRestSeconds(plan.restSeconds);
    setTimerRunning(false);
    setWorkoutElapsedSec(0);
    setWorkoutRunning(true);
    setClockMode('workout');
    setSelectedExId(loadedExercises[0]?.id ?? null);
    setIsFullscreen(true);
    onDraftChange({
      title: plan.title,
      date: formatISODate(0),
      durationMin: plan.estimatedMin,
      location: selectedLocation,
      exercises: loadedExercises,
      notes: '',
    });
    setCompletionBanner(null);
  };

  const ensureDraft = (): ActiveWorkoutDraft =>
    activeDraft ?? {
      title: 'Custom Session',
      date: formatISODate(0),
      durationMin: 45,
      exercises: [],
      notes: '',
    };

  const addPresetExercise = (preset: ExercisePreset) => {
    const base = ensureDraft();
    const newEx: WorkoutExercise = {
      id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: preset.name,
      primaryMuscle: preset.primaryMuscle,
      secondaryMuscles: preset.secondaryMuscles,
      animationType: guessAnimationType(preset),
      cue: preset.cue,
      sets: Array.from({ length: preset.defaultSets }, (_, i) => ({
        id: `set-${Date.now()}-${i}`,
        weightKg: preset.equipment.toLowerCase().includes('bodyweight')
          ? 0
          : profile.sex === 'female'
          ? 12.5
          : 20,
        reps: preset.defaultReps,
        completed: false,
      })),
    };
    onDraftChange({ ...base, exercises: [...base.exercises, newEx] });
  };

  const updateSet = (
    exId: string,
    setId: string,
    patch: Partial<{ weightKg: number; reps: number; completed: boolean }>
  ) => {
    if (!activeDraft) return;
    onDraftChange({
      ...activeDraft,
      exercises: activeDraft.exercises.map((ex) =>
        ex.id !== exId
          ? ex
          : {
              ...ex,
              sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
            }
      ),
    });
  };

  const addSetToExercise = (exId: string) => {
    if (!activeDraft) return;
    onDraftChange({
      ...activeDraft,
      exercises: activeDraft.exercises.map((ex) => {
        if (ex.id !== exId) return ex;
        const last = ex.sets[ex.sets.length - 1];
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              id: `set-${Date.now()}`,
              weightKg: last ? last.weightKg : 0,
              reps: last ? last.reps : 10,
              completed: false,
            },
          ],
        };
      }),
    });
  };

  const removeSet = (exId: string, setId: string) => {
    if (!activeDraft) return;
    onDraftChange({
      ...activeDraft,
      exercises: activeDraft.exercises.map((ex) =>
        ex.id !== exId ? ex : { ...ex, sets: ex.sets.filter((s) => s.id !== setId) }
      ),
    });
  };

  const removeExercise = (exId: string) => {
    if (!activeDraft) return;
    const nextEx = activeDraft.exercises.filter((ex) => ex.id !== exId);
    onDraftChange(nextEx.length ? { ...activeDraft, exercises: nextEx } : null);
  };

  const replaceExerciseInDraft = (exId: string, preset: ExercisePreset) => {
    if (!activeDraft) return;
    const weightDefault = preset.equipment.toLowerCase().includes('bodyweight')
      ? 0
      : profile.sex === 'female'
      ? 12.5
      : 20;
    onDraftChange({
      ...activeDraft,
      exercises: activeDraft.exercises.map((ex) =>
        ex.id !== exId
          ? ex
          : {
              id: `ex-${Date.now()}`,
              name: preset.name,
              primaryMuscle: preset.primaryMuscle,
              secondaryMuscles: preset.secondaryMuscles,
              animationType: preset.animationType,
              cue: preset.cue,
              sets: Array.from({ length: ex.sets.length || preset.defaultSets }, (_, i) => ({
                id: `set-${Date.now()}-${i}`,
                weightKg: weightDefault,
                reps: preset.defaultReps,
                completed: false,
              })),
            }
      ),
    });
  };

  const handleSave = () => {
    if (!activeDraft || activeDraft.exercises.length === 0) return;
    const normalizedExercises = activeDraft.exercises.map((ex) => ({
      ...ex,
      sets: ex.sets.map((s) => ({ ...s, completed: true })),
    }));
    const recordedDuration =
      workoutElapsedSec >= 60
        ? Math.max(1, Math.round(workoutElapsedSec / 60))
        : Number(activeDraft.durationMin) || 45;
    const totalSetsDone = normalizedExercises.reduce((s, e) => s + e.sets.length, 0);
    const totalVol = calcSessionVolume({ exercises: normalizedExercises });
    const { primary, secondary } = getTargetedMuscles(normalizedExercises);

    // Realistic MET-based calorie burn estimate (~5.5 METs resistance/conditioning + set density)
    const userKg = latestMeasurement?.weightKg ?? profile.weightKg ?? 75;
    const caloriesBurned = Math.max(
      45,
      Math.round((5.5 * 3.5 * userKg) / 200 * recordedDuration + totalSetsDone * 3.5)
    );

    const minsPart = Math.floor(workoutElapsedSec / 60);
    const secsPart = workoutElapsedSec % 60;
    const totalTimeLabel =
      workoutElapsedSec >= 10
        ? `${String(minsPart).padStart(2, '0')}:${String(secsPart).padStart(2, '0')}`
        : `${recordedDuration} min`;

    onSaveWorkout({
      id: `w-${Date.now()}`,
      title: activeDraft.title.trim() || 'Workout Session',
      date: activeDraft.date,
      durationMin: recordedDuration,
      location: activeDraft.location,
      programDay: activeDraft.programDay,
      notes: activeDraft.notes.trim() || undefined,
      exercises: normalizedExercises,
    });
    setWorkoutElapsedSec(0);
    setTimerRunning(false);

    setCheckInWeight(latestMeasurement?.weightKg ?? profile.weightKg);
    setCheckInBF(latestMeasurement?.bodyFatPct ?? (profile.sex === 'female' ? 23 : 15));
    setCheckInSaved(false);

    let nextUpText = 'Daily Planner updated from your live muscle recovery.';
    if (activeDraft.location) {
      setSelectedLocation(activeDraft.location);
      setSelectedPlanIdx(0);
      nextUpText = `Tomorrow's Smart Daily Plan will automatically prioritize your freshest muscles.`;
      setCompletionBanner(
        `Workout saved! Your Daily Planner has updated to prioritize fresh muscles next.`
      );
    } else {
      setCompletionBanner('Workout saved & muscle recovery updated.');
    }

    setWorkoutSummary({
      title: activeDraft.title.trim() || 'Workout Session',
      totalTimeLabel,
      caloriesBurned,
      totalSets: totalSetsDone,
      totalVolumeKg: totalVol,
      primaryMuscles: primary,
      secondaryMuscles: secondary,
      nextUpText,
    });
  };

  const filteredLibrary = EXERCISE_LIBRARY.filter(
    (ex) =>
      ex.name.toLowerCase().includes(search.toLowerCase()) ||
      MUSCLES[ex.primaryMuscle].name.toLowerCase().includes(search.toLowerCase())
  );

  const draftExercises = activeDraft?.exercises ?? [];
  const draftMuscles = getTargetedMuscles(draftExercises);
  const draftTotalSets = draftExercises.reduce((s, e) => s + e.sets.length, 0);
  const draftDoneSets = draftExercises.reduce(
    (s, e) => s + e.sets.filter((st) => st.completed).length,
    0
  );
  const overallDraftPct = draftTotalSets > 0 ? Math.round((draftDoneSets / draftTotalSets) * 100) : 0;
  const selectedExIdx = Math.max(
    0,
    draftExercises.findIndex((e) => e.id === selectedExId)
  );
  const selectedExercise = draftExercises[selectedExIdx] ?? draftExercises[0] ?? null;
  const nextExercise =
    draftExercises.find((e, idx) => idx > selectedExIdx && e.sets.some((s) => !s.completed)) ??
    draftExercises.find((e) => e.id !== selectedExercise?.id && e.sets.some((s) => !s.completed)) ??
    null;

  const handleGoToNextExercise = () => {
    if (!nextExercise) return;
    setSelectedExId(nextExercise.id);
    setClockMode('workout');
    setTimerRunning(false);
  };

  const plansForLocation = dailyPlansByLoc[selectedLocation];
  const currentPlan = plansForLocation[selectedPlanIdx] ?? plansForLocation[0];
  const planMuscles = getTargetedMuscles(currentPlan.exercises);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      {/* Active Workout First (Compact Sets + Loading Lines + Live Gear Bar) */}
      {activeDraft && draftExercises.length > 0 && (
        <div className="card" style={{ borderColor: 'rgba(15, 23, 42, 0.28)' }}>
          <div className="card-header" style={{ flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
              <MiniMuscleMap primary={draftMuscles.primary} secondary={draftMuscles.secondary} height={64} />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                  <span className="badge badge-emerald">ACTIVE</span>
                  {activeDraft.location && (
                    <span className="badge badge-cyan">
                      {LOCATION_META[activeDraft.location].label} · D{activeDraft.programDay}
                    </span>
                  )}
                  <span className="badge badge-slate mono">
                    {draftDoneSets}/{draftTotalSets} sets
                  </span>
                </div>
                <h3 style={{ margin: '0.28rem 0 0.2rem', fontSize: '1.1rem', fontFamily: 'var(--font-display)' }}>
                  {activeDraft.title}
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {draftMuscles.primary.map((m) => (
                    <button
                      key={m}
                      type="button"
                      className="badge badge-emerald"
                      style={{ fontSize: '0.66rem', padding: '1px 6px', cursor: 'pointer' }}
                      onClick={() =>
                        setMuscleModal({
                          muscleId: m,
                          mode: 'browse',
                          initialLocation: activeDraft.location ?? 'all',
                        })
                      }
                    >
                      {MUSCLES[m].name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Workout Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setIsFullscreen(true)}
                title="Open Full-Screen Focus Mode"
              >
                <Maximize2 size={13} /> Focus Mode
              </button>
              <button className="btn btn-sm" onClick={() => setShowLibrary((v) => !v)}>
                <Plus size={13} /> Add
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => onDraftChange(null)} title="Discard">
                <Trash2 size={14} color="#e11d48" />
              </button>
              <button className="btn btn-primary btn-sm" onClick={handleSave}>
                Finish
              </button>
            </div>
          </div>

          {/* Big Animated Full-Workout & Rest Clock + Selected Exercise Spotlight */}
          <WorkoutClock
            selectedExercise={selectedExercise}
            sex={profile.sex}
            clockMode={clockMode}
            onModeChange={setClockMode}
            workoutElapsedSec={workoutElapsedSec}
            workoutRunning={workoutRunning}
            onToggleWorkoutTimer={() => setWorkoutRunning((r) => !r)}
            onResetWorkoutTimer={() => setWorkoutElapsedSec(0)}
            estimatedMin={activeDraft.durationMin}
            restSeconds={restSeconds}
            restMax={timerMax}
            restRunning={timerRunning}
            onToggleRestTimer={() => setTimerRunning((r) => !r)}
            onSetRestPreset={(sec) => {
              setTimerMax(sec);
              setRestSeconds(sec);
              setTimerRunning(true);
              setClockMode('rest');
            }}
            hasNextExercise={Boolean(nextExercise)}
            nextExerciseName={nextExercise?.name}
            onNextExercise={handleGoToNextExercise}
            onFinishTraining={handleSave}
            onExpand3D={
              selectedExercise
                ? () =>
                    setExpanded3D({
                      name: selectedExercise.name,
                      type: selectedExercise.animationType ?? 'squat',
                      cue: selectedExercise.cue ?? 'Control every rep.',
                      muscle: MUSCLES[selectedExercise.primaryMuscle].name,
                    })
                : undefined
            }
          />

          {/* Overall Workout Loading Bar */}
          <div style={{ marginBlockEnd: '0.85rem' }}>
            <div className="progress-track" style={{ blockSize: 6 }}>
              <div className="progress-fill" style={{ inlineSize: `${overallDraftPct}%`, background: '#059669' }} />
            </div>
          </div>

          {/* Live Gear Selector inside Active Workout */}
          {activeDraft.location && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 5,
                paddingBlockEnd: '0.8rem',
                marginBlockEnd: '0.85rem',
                borderBlockEnd: '1px solid var(--border-subtle)',
              }}
            >
              <span style={{ fontSize: '0.73rem', fontWeight: 600, color: 'var(--text-secondary)', marginInlineEnd: 4 }}>
                Available gear:
              </span>
              {LOCATION_EQUIPMENT_OPTIONS[activeDraft.location].map((opt) => {
                const active = (equipmentByLocation[activeDraft.location!] ?? []).includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onToggleEquipment(activeDraft.location!, opt.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                      padding: '3px 8px',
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
          )}

          {showLibrary && (
            <div
              style={{
                padding: '0.85rem',
                borderRadius: 12,
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                marginBlockEnd: '0.9rem',
              }}
            >
              <div style={{ position: 'relative', marginBlockEnd: '0.6rem' }}>
                <Search
                  size={14}
                  color="#64748b"
                  style={{ position: 'absolute', insetInlineStart: 10, insetBlockStart: 11 }}
                />
                <input
                  className="input"
                  style={{ paddingInlineStart: '2rem' }}
                  placeholder="Search exercise or muscle..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
                  gap: '0.4rem',
                  maxBlockSize: 180,
                  overflowY: 'auto',
                }}
              >
                {filteredLibrary.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => addPresetExercise(preset)}
                    style={{
                      textAlign: 'start',
                      padding: '0.5rem 0.65rem',
                      borderRadius: 9,
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-modal)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2,
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '0.82rem' }}>{preset.name}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--accent-emerald)' }}>
                      {MUSCLES[preset.primaryMuscle].name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Compact Active Exercise Cards with Loading Line & Tap-to-Complete Set Pills */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {draftExercises.map((ex) => {
              const doneCount = ex.sets.filter((s) => s.completed).length;
              const pct = ex.sets.length > 0 ? Math.round((doneCount / ex.sets.length) * 100) : 0;
              const isEditing = editingExerciseId === ex.id;
              return (
                <div
                  key={ex.id}
                  onClick={() => setSelectedExId(ex.id)}
                  style={{
                    padding: '0.85rem',
                    borderRadius: 14,
                    background: 'var(--bg-surface)',
                    border:
                      selectedExercise?.id === ex.id
                        ? '1.5px solid var(--accent-emerald)'
                        : '1px solid var(--border-subtle)',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <Exercise3DViewer
                      type={ex.animationType ?? 'squat'}
                      sex={profile.sex}
                      label={ex.name}
                      onExpand={() =>
                        setExpanded3D({
                          name: ex.name,
                          type: ex.animationType ?? 'squat',
                          cue: ex.cue ?? 'Control every rep.',
                          muscle: MUSCLES[ex.primaryMuscle].name,
                        })
                      }
                    />

                    <div style={{ flex: 1, minInlineSize: 200 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.4rem' }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{ex.name}</div>
                          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBlockStart: 3 }}>
                            <button
                              type="button"
                              className="badge badge-emerald"
                              style={{ cursor: 'pointer', fontSize: '0.67rem' }}
                              onClick={() =>
                                setMuscleModal({
                                  muscleId: ex.primaryMuscle,
                                  mode: 'browse',
                                  initialLocation: activeDraft.location ?? 'all',
                                })
                              }
                            >
                              {MUSCLES[ex.primaryMuscle].name}
                            </button>
                            <span className="badge badge-slate mono" style={{ fontSize: '0.67rem' }}>
                              {doneCount}/{ex.sets.length}
                            </span>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: 4 }}>
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{ padding: '0.28rem 0.52rem', fontSize: '0.73rem' }}
                            onClick={() =>
                              setMuscleModal({
                                muscleId: ex.primaryMuscle,
                                mode: 'replace',
                                replaceExerciseId: ex.id,
                                replacingName: ex.name,
                                initialLocation: activeDraft.location ?? 'all',
                              })
                            }
                          >
                            <RefreshCw size={12} /> Replace
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '0.28rem 0.42rem' }}
                            onClick={() => setEditingExerciseId(isEditing ? null : ex.id)}
                            title="Edit weight/reps"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '0.28rem 0.42rem' }}
                            onClick={() => removeExercise(ex.id)}
                          >
                            <Trash2 size={13} color="#e11d48" />
                          </button>
                        </div>
                      </div>

                      {/* Exercise Progress Loading Line */}
                      <div className="progress-track" style={{ blockSize: 5, marginBlock: '0.55rem' }}>
                        <div className="progress-fill" style={{ inlineSize: `${pct}%`, background: '#059669' }} />
                      </div>

                      {/* Compact Tap-to-Complete Set Pills */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                        {ex.sets.map((s, idx) => (
                          <button
                            key={s.id}
                            type="button"
                            className={`set-pill mono ${s.completed ? 'done' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedExId(ex.id);
                              const nextDone = !s.completed;
                              updateSet(ex.id, s.id, { completed: nextDone });
                              if (nextDone) {
                                setTimerMax(goalRest);
                                setRestSeconds(goalRest);
                                setTimerRunning(true);
                                setClockMode('rest');
                              }
                            }}
                          >
                            {s.completed && <Check size={12} />}
                            <span>S{idx + 1}</span>
                            <span style={{ opacity: 0.78 }}>
                              {s.weightKg > 0 ? `${s.weightKg}kg×${s.reps}` : `×${s.reps}`}
                            </span>
                          </button>
                        ))}
                        <button
                          type="button"
                          className="set-pill"
                          style={{ paddingInline: 8, color: 'var(--text-secondary)' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            addSetToExercise(ex.id);
                          }}
                          title="Add set"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {/* Next Workout / Finish Training Action when all sets of this exercise are done */}
                      {ex.sets.length > 0 && doneCount >= ex.sets.length && (
                        <div style={{ marginBlockStart: '0.65rem' }}>
                          {nextExercise && nextExercise.id !== ex.id ? (
                            <button
                              type="button"
                              className="btn btn-sm"
                              style={{
                                background: '#22c55e',
                                borderColor: '#22c55e',
                                color: '#ffffff',
                                fontWeight: 700,
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleGoToNextExercise();
                              }}
                            >
                              Next Workout: {nextExercise.name} <ArrowRight size={14} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-sm"
                              style={{
                                background: '#22c55e',
                                borderColor: '#22c55e',
                                color: '#ffffff',
                                fontWeight: 700,
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSave();
                              }}
                            >
                              <CheckCircle2 size={14} /> Finish Training for Today
                            </button>
                          )}
                        </div>
                      )}

                      {/* Optional Compact Inline Editor when Pencil clicked */}
                      {isEditing && (
                        <div
                          style={{
                            marginBlockStart: '0.65rem',
                            padding: '0.6rem',
                            borderRadius: 10,
                            background: 'var(--bg-modal)',
                            border: '1px solid var(--border-subtle)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 6,
                          }}
                        >
                          {ex.sets.map((s, idx) => (
                            <div
                              key={s.id}
                              style={{
                                display: 'grid',
                                gridTemplateColumns: '32px 1fr 1fr 28px',
                                gap: 6,
                                alignItems: 'center',
                              }}
                            >
                              <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                                S{idx + 1}
                              </span>
                              <input
                                className="input mono"
                                style={{ padding: '0.32rem 0.5rem', fontSize: '0.8rem' }}
                                type="number"
                                step="2.5"
                                min="0"
                                placeholder="kg"
                                value={s.weightKg}
                                onChange={(e) => updateSet(ex.id, s.id, { weightKg: Number(e.target.value) })}
                              />
                              <input
                                className="input mono"
                                style={{ padding: '0.32rem 0.5rem', fontSize: '0.8rem' }}
                                type="number"
                                min="1"
                                placeholder="reps"
                                value={s.reps}
                                onChange={(e) => updateSet(ex.id, s.id, { reps: Number(e.target.value) })}
                              />
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                style={{ padding: 2 }}
                                onClick={() => removeSet(ex.id, s.id)}
                              >
                                <Trash2 size={12} color="#64748b" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Bottom Finish Training for Today CTA */}
            <button
              type="button"
              className="btn"
              style={{
                inlineSize: '100%',
                padding: '0.8rem',
                borderRadius: 12,
                background: overallDraftPct === 100 ? '#22c55e' : 'var(--btn-primary-bg)',
                borderColor: overallDraftPct === 100 ? '#22c55e' : 'var(--btn-primary-bg)',
                color: overallDraftPct === 100 ? '#ffffff' : 'var(--btn-primary-text)',
                fontWeight: 700,
                fontSize: '0.94rem',
              }}
              onClick={handleSave}
            >
              <CheckCircle2 size={17} /> Finish Training for Today
            </button>
          </div>
        </div>
      )}

      {/* Compact Workout Plan Browser (hidden behind a clean toggle while an active workout is open so there's zero duplication) */}
      {hasActiveDraft && !showPlanBrowser ? (
        <button
          type="button"
          className="btn"
          style={{ alignSelf: 'flex-start' }}
          onClick={() => setShowPlanBrowser(true)}
        >
          <Sparkles size={14} color="#22c55e" /> Browse Other Days / Switch Plan
        </button>
      ) : (
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap', marginBlockEnd: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <div className="segmented">
              {(['home', 'outdoor', 'gym'] as WorkoutLocation[]).map((loc) => {
                const Icon = LOCATION_ICONS[loc];
                return (
                  <button
                    key={loc}
                    type="button"
                    className={selectedLocation === loc ? 'active' : ''}
                    onClick={() => handleChooseLocation(loc)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    <Icon size={13} />
                    <span>{LOCATION_META[loc].label}</span>
                  </button>
                );
              })}
            </div>
            <span className="badge badge-emerald" style={{ textTransform: 'capitalize' }}>
              {profile.sex} · {GOAL_META[profile.goal].shortLabel} · {FOCUS_META[profile.focusAreas[0] ?? 'full-body'].label}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {hasActiveDraft && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowPlanBrowser(false)}>
                Hide
              </button>
            )}
            <button type="button" className="btn btn-sm" onClick={onOpenProfile}>
              <SlidersHorizontal size={13} /> Goal
            </button>
          </div>
        </div>

        {completionBanner && (
          <div
            style={{
              marginBlockStart: '0.95rem',
              padding: '1rem',
              borderRadius: 14,
              background: 'rgba(5, 150, 105, 0.08)',
              border: '1px solid rgba(5, 150, 105, 0.32)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#047857', fontWeight: 700, fontSize: '0.9rem' }}>
                <CheckCircle2 size={18} />
                <span>{completionBanner}</span>
              </div>
              <span className="badge badge-cyan mono">
                {targetProgress.daysLeft}d left · Goal {targetProgress.targetWeightKg}kg / {targetProgress.targetBodyFatPct}% BF
              </span>
            </div>

            {/* Live Target Progress Bar */}
            <div>
              <div className="progress-track" style={{ blockSize: 6 }}>
                <div
                  className="progress-fill"
                  style={{ inlineSize: `${targetProgress.weightProgressPct}%`, background: '#059669' }}
                />
              </div>
              <div className="mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-secondary)', marginBlockStart: 4 }}>
                <span>
                  Current: {targetProgress.currentWeightKg}kg · {targetProgress.currentBodyFatPct}% BF
                </span>
                <span>
                  {targetProgress.weightProgressPct}% to target ({profile.targetDate})
                </span>
              </div>
            </div>

            {/* Post-Workout 2-Second Body Check-In */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '0.5rem',
                paddingBlockStart: '0.6rem',
                borderBlockStart: '1px solid rgba(5, 150, 105, 0.18)',
              }}
            >
              <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Quick check-in:
              </span>
              <input
                className="input mono"
                style={{ inlineSize: 88, padding: '0.32rem 0.5rem', fontSize: '0.8rem' }}
                type="number"
                step="0.1"
                value={checkInWeight}
                onChange={(e) => {
                  setCheckInWeight(Number(e.target.value));
                  setCheckInSaved(false);
                }}
                aria-label="Current weight in kg"
              />
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>kg</span>
              <input
                className="input mono"
                style={{ inlineSize: 76, padding: '0.32rem 0.5rem', fontSize: '0.8rem' }}
                type="number"
                step="0.1"
                value={checkInBF}
                onChange={(e) => {
                  setCheckInBF(Number(e.target.value));
                  setCheckInSaved(false);
                }}
                aria-label="Current body fat percentage"
              />
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>% BF</span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onQuickBodyCheckIn(checkInWeight, checkInBF);
                  setCheckInSaved(true);
                }}
              >
                {checkInSaved ? 'Updated ✓' : 'Update Progress'}
              </button>
            </div>
          </div>
        )}

        {/* Recommended Workout Preview */}
        {selectedLocation && currentPlan && (
          <div
            style={{
              marginBlockStart: '1rem',
              padding: '1rem',
              borderRadius: 14,
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-strong)',
            }}
          >
            {/* Available Equipment Selector */}
            <div
              style={{
                paddingBlockEnd: '0.8rem',
                marginBlockEnd: '0.85rem',
                borderBlockEnd: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-secondary)', marginBlockEnd: '0.45rem' }}>
                {selectedLocation === 'home'
                  ? 'What do you have at home? (Tap to update workout)'
                  : selectedLocation === 'outdoor'
                  ? 'What do you want to use outdoors? (Tap to update workout)'
                  : 'Gym equipment available:'}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {LOCATION_EQUIPMENT_OPTIONS[selectedLocation].map((opt) => {
                  const active = (equipmentByLocation[selectedLocation] ?? []).includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onToggleEquipment(selectedLocation, opt.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '4px 10px',
                        borderRadius: 99,
                        fontSize: '0.74rem',
                        fontWeight: 600,
                        border: `1px solid ${active ? 'var(--btn-primary-bg)' : 'var(--border-subtle)'}`,
                        background: active ? 'var(--btn-primary-bg)' : 'var(--bg-input)',
                        color: active ? 'var(--btn-primary-text)' : 'var(--text-secondary)',
                      }}
                    >
                      {active && <Check size={11} />}
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.85rem',
                marginBlockEnd: '0.85rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
                <MiniMuscleMap primary={planMuscles.primary} secondary={planMuscles.secondary} height={72} />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-emerald">
                      <Sparkles size={11} />
                      {currentPlan.isSmartPick ? `Smart Pick · ${currentPlan.avgFreshnessPct}% Fresh` : `${currentPlan.avgFreshnessPct}% Fresh`}
                    </span>
                    <span className="badge badge-cyan">
                      {currentPlan.recommendedMuscleCountLabel}
                    </span>
                    <span className="badge badge-slate mono">
                      {currentPlan.estimatedMin}m · Rest {currentPlan.restSeconds}s
                    </span>
                  </div>
                  <h4 style={{ margin: '0.32rem 0 0.2rem', fontSize: '1.05rem', fontFamily: 'var(--font-display)' }}>
                    {currentPlan.title}
                  </h4>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBlockEnd: 5 }}>
                    {currentPlan.reason}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {planMuscles.primary.map((m) => (
                      <button
                        key={m}
                        type="button"
                        className="badge badge-emerald"
                        style={{ fontSize: '0.67rem', padding: '1px 6px', cursor: 'pointer' }}
                        onClick={() =>
                          setMuscleModal({
                            muscleId: m,
                            mode: 'browse',
                            initialLocation: selectedLocation,
                          })
                        }
                      >
                        {MUSCLES[m].name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button type="button" className="btn btn-primary" onClick={handleStartRecommended}>
                Start Now <ArrowRight size={15} />
              </button>
            </div>

            {/* Smart Recovery-Ranked Split Switcher */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBlockEnd: '0.9rem' }}>
              {plansForLocation.map((p, idx) => {
                const active = selectedPlanIdx === idx;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPlanIdx(idx)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '4px 10px',
                      borderRadius: 99,
                      fontSize: '0.73rem',
                      fontWeight: 600,
                      border: `1.5px solid ${active ? 'var(--accent-emerald)' : 'var(--border-subtle)'}`,
                      background: active ? 'rgba(34,197,94,0.14)' : 'var(--bg-modal)',
                      color: active ? 'var(--accent-emerald)' : 'var(--text-secondary)',
                    }}
                  >
                    {p.isSmartPick && <span>★</span>}
                    <span>{p.label}</span>
                    <span className="mono" style={{ fontSize: '0.66rem', opacity: 0.8 }}>
                      {p.avgFreshnessPct}%
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '0.75rem',
              }}
            >
              {currentPlan.exercises.map((ex) => (
                <div
                  key={ex.name}
                  style={{
                    display: 'flex',
                    gap: '0.8rem',
                    padding: '0.75rem',
                    borderRadius: 12,
                    background: 'var(--bg-modal)',
                    border: '1px solid var(--border-subtle)',
                    alignItems: 'center',
                  }}
                >
                  <Exercise3DViewer
                    type={ex.animationType}
                    sex={profile.sex}
                    label={ex.name}
                    onExpand={() =>
                      setExpanded3D({
                        name: ex.name,
                        type: ex.animationType,
                        cue: `${ex.cue} (${ex.tempo})`,
                        muscle: MUSCLES[ex.primaryMuscle].name,
                      })
                    }
                  />
                  <div style={{ minInlineSize: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBlockEnd: 5 }}>
                      {ex.name}
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      <span className="badge badge-emerald">{MUSCLES[ex.primaryMuscle].name}</span>
                      <span className="badge badge-slate mono">
                        {ex.sets}×{ex.reps}
                      </span>
                      {ex.defaultWeightKg > 0 && (
                        <span className="badge badge-amber mono">{ex.defaultWeightKg}kg</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      )}

      {/* Completed Workouts */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <Dumbbell size={17} color="#0f172a" />
            Completed Workouts
          </h3>
          <span className="badge badge-slate">{workouts.length} recorded</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '0.75rem' }}>
          {workouts.map((w) => {
            const vol = calcSessionVolume(w);
            const { primary, secondary } = getTargetedMuscles(w.exercises);
            return (
              <div
                key={w.id}
                style={{
                  padding: '0.85rem',
                  borderRadius: 12,
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  gap: '0.75rem',
                  alignItems: 'flex-start',
                }}
              >
                <MiniMuscleMap primary={primary} secondary={secondary} height={70} />
                <div style={{ flex: 1, minInlineSize: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.4rem' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{w.title}</div>
                      <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBlockStart: 2 }}>
                        {w.date} · {w.durationMin}m · {vol.toLocaleString()} kg
                      </div>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={() => onDeleteWorkout(w.id)}>
                      <Trash2 size={13} color="#64748b" />
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBlockStart: '0.45rem' }}>
                    {w.location && (
                      <span className="badge badge-cyan" style={{ fontSize: '0.66rem', padding: '1px 6px' }}>
                        {LOCATION_META[w.location].label}
                      </span>
                    )}
                    {primary.map((m) => (
                      <button
                        key={m}
                        className="badge badge-emerald"
                        style={{ cursor: 'pointer', fontSize: '0.66rem', padding: '1px 6px' }}
                        onClick={() => onSelectMuscle?.(m)}
                      >
                        {MUSCLES[m].name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full-Screen Active Workout Player (Dribbble-style Focus Mode) */}
      {isFullscreen && activeDraft && draftExercises.length > 0 && (
        <ActiveWorkoutFullscreen
          title={activeDraft.title}
          exercises={draftExercises}
          selectedExId={selectedExercise?.id ?? null}
          onSelectExId={setSelectedExId}
          sex={profile.sex}
          userWeightKg={latestMeasurement?.weightKg ?? profile.weightKg}
          estimatedMin={activeDraft.durationMin}
          clockMode={clockMode}
          onClockModeChange={setClockMode}
          workoutElapsedSec={workoutElapsedSec}
          workoutRunning={workoutRunning}
          onToggleWorkoutTimer={() => setWorkoutRunning((r) => !r)}
          onResetWorkoutTimer={() => setWorkoutElapsedSec(0)}
          restSeconds={restSeconds}
          restMax={timerMax}
          restRunning={timerRunning}
          onToggleRestTimer={() => setTimerRunning((r) => !r)}
          onSetRestPreset={(sec) => {
            setTimerMax(sec);
            setRestSeconds(sec);
            setTimerRunning(true);
            setClockMode('rest');
          }}
          onToggleSetDone={(exId, setId, nextDone) => {
            updateSet(exId, setId, { completed: nextDone });
            if (nextDone) {
              setTimerMax(goalRest);
              setRestSeconds(goalRest);
              setTimerRunning(true);
              setClockMode('rest');
            }
          }}
          onUpdateSet={(exId, setId, patch) => updateSet(exId, setId, patch)}
          onAddSet={addSetToExercise}
          onRemoveSet={removeSet}
          onReplaceExercise={(ex) =>
            setMuscleModal({
              muscleId: ex.primaryMuscle,
              mode: 'replace',
              replaceExerciseId: ex.id,
              replacingName: ex.name,
              initialLocation: activeDraft.location ?? 'all',
            })
          }
          onBrowseMuscle={(muscleId) =>
            setMuscleModal({
              muscleId,
              mode: 'browse',
              initialLocation: activeDraft.location ?? 'all',
            })
          }
          onFinishTraining={() => {
            setIsFullscreen(false);
            handleSave();
          }}
          onMinimize={() => setIsFullscreen(false)}
        />
      )}

      {/* Muscle Exercise Browser & Replace Exercise Modal */}
      {muscleModal && (
        <MuscleExerciseModal
          muscleId={muscleModal.muscleId}
          profile={profile}
          mode={muscleModal.mode}
          replacingName={muscleModal.replacingName}
          initialLocation={muscleModal.initialLocation}
          onClose={() => setMuscleModal(null)}
          onSelectExercise={(preset) => {
            if (muscleModal.mode === 'replace' && muscleModal.replaceExerciseId) {
              replaceExerciseInDraft(muscleModal.replaceExerciseId, preset);
            } else {
              addPresetExercise(preset);
            }
          }}
        />
      )}

      {/* Post-Workout Summary Modal (Calories Burned, Total Time, Muscles, Target Progress) */}
      {workoutSummary && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 75,
            background: 'rgba(15, 23, 42, 0.72)',
            backdropFilter: 'blur(8px)',
            display: 'grid',
            placeItems: 'center',
            padding: '1rem',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setWorkoutSummary(null);
          }}
        >
          <div
            className="card"
            style={{
              inlineSize: '100%',
              maxInlineSize: 520,
              background: 'var(--bg-modal)',
              borderColor: 'var(--border-strong)',
              padding: '1.4rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                <span
                  style={{
                    inlineSize: 42,
                    blockSize: 42,
                    borderRadius: 12,
                    background: 'rgba(34, 197, 94, 0.16)',
                    color: '#16a34a',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Trophy size={22} />
                </span>
                <div>
                  <span className="badge badge-emerald">TRAINING COMPLETE</span>
                  <h3 style={{ margin: '0.25rem 0 0', fontSize: '1.2rem', fontFamily: 'var(--font-display)' }}>
                    {workoutSummary.title}
                  </h3>
                </div>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setWorkoutSummary(null)}>
                <X size={18} />
              </button>
            </div>

            {/* 3 Highlight Stat Tiles: Calories, Total Time, Sets & Volume */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem' }}>
              <div
                style={{
                  padding: '0.8rem 0.6rem',
                  borderRadius: 12,
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  textAlign: 'center',
                }}
              >
                <Flame size={16} color="#ea580c" style={{ marginInline: 'auto', marginBlockEnd: 4 }} />
                <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                  ~{workoutSummary.caloriesBurned}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>kcal burned</div>
              </div>

              <div
                style={{
                  padding: '0.8rem 0.6rem',
                  borderRadius: 12,
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  textAlign: 'center',
                }}
              >
                <Clock size={16} color="#16a34a" style={{ marginInline: 'auto', marginBlockEnd: 4 }} />
                <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                  {workoutSummary.totalTimeLabel}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>total time</div>
              </div>

              <div
                style={{
                  padding: '0.8rem 0.6rem',
                  borderRadius: 12,
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  textAlign: 'center',
                }}
              >
                <Dumbbell size={16} color="#2563eb" style={{ marginInline: 'auto', marginBlockEnd: 4 }} />
                <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                  {workoutSummary.totalSets}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  sets · {workoutSummary.totalVolumeKg.toLocaleString()}kg
                </div>
              </div>
            </div>

            {/* Muscles Trained + Next Up */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                padding: '0.8rem',
                borderRadius: 12,
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <MiniMuscleMap
                primary={workoutSummary.primaryMuscles}
                secondary={workoutSummary.secondaryMuscles}
                height={68}
              />
              <div>
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-secondary)', marginBlockEnd: 4 }}>
                  Muscles Trained Today
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBlockEnd: 6 }}>
                  {workoutSummary.primaryMuscles.map((m) => (
                    <span key={m} className="badge badge-emerald" style={{ fontSize: '0.67rem', padding: '1px 6px' }}>
                      {MUSCLES[m].name}
                    </span>
                  ))}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', fontWeight: 600 }}>
                  {workoutSummary.nextUpText}
                </div>
              </div>
            </div>

            {/* Target Progress & Quick Check-In */}
            <div
              style={{
                padding: '0.8rem',
                borderRadius: 12,
                background: 'rgba(5, 150, 105, 0.08)',
                border: '1px solid rgba(5, 150, 105, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 700, flexWrap: 'wrap', gap: 4 }}>
                <span>Goal: {targetProgress.targetWeightKg}kg · {targetProgress.targetBodyFatPct}% BF</span>
                <span className="mono" style={{ color: '#059669' }}>
                  Est. {targetProgress.estimatedDateFormatted} ({targetProgress.rhythmDeltaLabel})
                </span>
              </div>
              <div className="progress-track" style={{ blockSize: 6 }}>
                <div
                  className="progress-fill"
                  style={{ inlineSize: `${targetProgress.weightProgressPct}%`, background: '#22c55e' }}
                />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                <input
                  className="input mono"
                  style={{ inlineSize: 82, padding: '0.3rem 0.45rem', fontSize: '0.78rem' }}
                  type="number"
                  step="0.1"
                  value={checkInWeight}
                  onChange={(e) => {
                    setCheckInWeight(Number(e.target.value));
                    setCheckInSaved(false);
                  }}
                />
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>kg</span>
                <input
                  className="input mono"
                  style={{ inlineSize: 70, padding: '0.3rem 0.45rem', fontSize: '0.78rem' }}
                  type="number"
                  step="0.1"
                  value={checkInBF}
                  onChange={(e) => {
                    setCheckInBF(Number(e.target.value));
                    setCheckInSaved(false);
                  }}
                />
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>% BF</span>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    onQuickBodyCheckIn(checkInWeight, checkInBF);
                    setCheckInSaved(true);
                  }}
                >
                  {checkInSaved ? 'Saved ✓' : 'Log Check-In'}
                </button>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ inlineSize: '100%' }}
              onClick={() => setWorkoutSummary(null)}
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen 3D Form Coach Modal */}
      {expanded3D && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 65,
            background: 'rgba(15, 23, 42, 0.72)',
            backdropFilter: 'blur(8px)',
            display: 'grid',
            placeItems: 'center',
            padding: '1rem',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setExpanded3D(null);
          }}
        >
          <div
            className="card"
            style={{
              inlineSize: '100%',
              maxInlineSize: 660,
              background: 'var(--bg-modal)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <div className="card-header">
              <div>
                <h3 className="card-title" style={{ fontSize: '1.15rem' }}>
                  {expanded3D.name}
                </h3>
                <div style={{ display: 'flex', gap: '0.4rem', marginBlockStart: '0.3rem' }}>
                  <span className="badge badge-emerald">{expanded3D.muscle}</span>
                  <span className="badge badge-cyan" style={{ textTransform: 'capitalize' }}>
                    {profile.sex} 3D Coach
                  </span>
                </div>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setExpanded3D(null)}>
                <X size={18} />
              </button>
            </div>
            <Exercise3DViewer
              type={expanded3D.type}
              sex={profile.sex}
              label={expanded3D.name}
              cue={expanded3D.cue}
              size="large"
            />
          </div>
        </div>
      )}
    </div>
  );
}
