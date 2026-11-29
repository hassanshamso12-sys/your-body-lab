import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Dumbbell,
  FlaskConical,
  LayoutDashboard,
  Moon,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  Sun,
  Utensils,
} from 'lucide-react';
import { AnatomyMap } from './components/AnatomyMap';
import { BodyMetrics } from './components/BodyMetrics';
import { NutritionTracker } from './components/NutritionTracker';
import { OnboardingWizard } from './components/OnboardingWizard';
import { OverviewDashboard } from './components/OverviewDashboard';
import { ProfileSetupModal } from './components/ProfileSetupModal';
import { SportBackground } from './components/SportBackground';
import { WorkoutTracker } from './components/WorkoutTracker';
import { MUSCLES } from './data/anatomyData';
import { computeMuscleRecovery, createInitialState, formatISODate } from './data/initialState';
import { getSmartDailyPlans, getTailoredProgram, GOAL_META } from './data/smartCoach';
import type {
  ActiveWorkoutDraft,
  AppTab,
  BodyLabState,
  EquipmentId,
  ExercisePreset,
  MuscleGroupId,
  WorkoutExercise,
  WorkoutLocation,
} from './types';

const STORAGE_KEY = 'your-body-lab-state-v1';

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof LayoutDashboard; subtitle: string }[] = [
  {
    id: 'overview',
    label: 'Home',
    icon: LayoutDashboard,
    subtitle: 'Pick a workout, resume in-progress training, or check today’s stats.',
  },
  {
    id: 'anatomy',
    label: 'Anatomy',
    icon: Activity,
    subtitle: 'Interactive muscle recovery map synced with your workouts.',
  },
  {
    id: 'workouts',
    label: 'Workouts',
    icon: Dumbbell,
    subtitle: '3D-guided workouts tailored to your body, goal, and location.',
  },
  {
    id: 'metrics',
    label: 'Body Metrics',
    icon: Ruler,
    subtitle: 'Weight, body fat %, lean mass, and measurements.',
  },
  {
    id: 'nutrition',
    label: 'Nutrition',
    icon: Utensils,
    subtitle: 'Calories, protein, macros, and hydration.',
  },
];

function loadState(): BodyLabState {
  const fallback = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<BodyLabState>;
      return {
        ...fallback,
        ...parsed,
        profile: {
          ...fallback.profile,
          ...(parsed.profile ?? {}),
        },
        programProgress: {
          ...fallback.programProgress,
          ...(parsed.programProgress ?? {}),
        },
        equipmentByLocation: {
          ...fallback.equipmentByLocation,
          ...(parsed.equipmentByLocation ?? {}),
        },
      };
    }
  } catch {
    // Fallback to initial state if storage is unavailable
  }
  return fallback;
}

export function App() {
  const [state, setState] = useState<BodyLabState>(loadState);
  const [activeTab, setActiveTab] = useState<AppTab>('overview');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroupId>('chest');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(() => !state.profile.profileConfigured);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return (localStorage.getItem('ybl-theme') as 'light' | 'dark') || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('ybl-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const recovery = useMemo(() => {
    const hoursMap = Object.fromEntries(
      Object.values(MUSCLES).map((m) => [m.id, m.recoveryHours])
    ) as Record<MuscleGroupId, number>;
    return computeMuscleRecovery(state.workouts, hoursMap);
  }, [state.workouts]);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  const setActiveDraft = (draft: ActiveWorkoutDraft | null) => {
    setState((prev) => ({ ...prev, activeDraft: draft }));
  };

  const handleToggleEquipment = (loc: WorkoutLocation, eq: EquipmentId) => {
    setState((prev) => {
      const current = prev.equipmentByLocation[loc] ?? [];
      if (loc === 'home' && eq === 'bodyweight') return prev;
      const exists = current.includes(eq);
      const next = exists ? current.filter((item) => item !== eq) : [...current, eq];
      if (next.length === 0) return prev;

      // If an active workout is currently running for this location, live-update its exercises to match the new gear
      let updatedDraft = prev.activeDraft;
      if (updatedDraft && updatedDraft.location === loc && updatedDraft.programDay) {
        const days = getTailoredProgram(loc, prev.profile, next);
        const plan = days[(updatedDraft.programDay - 1) % days.length];
        if (plan) {
          updatedDraft = {
            ...updatedDraft,
            exercises: plan.exercises.map((ex, idx) => ({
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
            })),
          };
        }
      }

      return {
        ...prev,
        activeDraft: updatedDraft,
        equipmentByLocation: {
          ...prev.equipmentByLocation,
          [loc]: next,
        },
      };
    });
  };

  const handleStartLocationWorkout = (loc: WorkoutLocation) => {
    const dailyPlans = getSmartDailyPlans(
      loc,
      state.profile,
      recovery,
      state.workouts.length,
      state.equipmentByLocation[loc]
    );
    const plan = dailyPlans[0];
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

    setActiveDraft({
      title: plan.title,
      date: formatISODate(0),
      durationMin: plan.estimatedMin,
      location: loc,
      exercises: loadedExercises,
      notes: '',
    });
    setActiveTab('workouts');
  };

  const handleQuickAddExercise = (preset: ExercisePreset) => {
    const newEx: WorkoutExercise = {
      id: `ex-${Date.now()}`,
      name: preset.name,
      primaryMuscle: preset.primaryMuscle,
      secondaryMuscles: preset.secondaryMuscles,
      cue: preset.cue,
      sets: Array.from({ length: preset.defaultSets }, (_, i) => ({
        id: `set-${Date.now()}-${i}`,
        weightKg: state.profile.sex === 'female' ? 12.5 : 20,
        reps: preset.defaultReps,
        completed: false,
      })),
    };
    setState((prev) => {
      const existing = prev.activeDraft;
      const nextDraft: ActiveWorkoutDraft = existing
        ? { ...existing, exercises: [...existing.exercises, newEx] }
        : {
            title: 'Custom Lab Session',
            date: formatISODate(0),
            durationMin: 45,
            exercises: [newEx],
            notes: '',
          };
      return { ...prev, activeDraft: nextDraft };
    });
    setActiveTab('workouts');
  };

  const handleResetDemo = () => {
    const fresh = createInitialState();
    setState(fresh);
  };

  return (
    <>
      <SportBackground />
      <div className="app-shell">
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <div>
          <div className="brand">
            <div className="brand-mark">
              <FlaskConical size={20} />
            </div>
            <div>
              <div className="brand-title">Your Body Lab</div>
              <div className="brand-sub">Physiology OS</div>
            </div>
          </div>

          <nav className="nav-list" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
            Data saves locally in your browser automatically.
          </div>
          <button className="btn btn-sm" onClick={handleResetDemo}>
            <RotateCcw size={13} /> Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="main-area">
        <header className="page-header">
          <div>
            <h1 className="page-title">{currentNav.label}</h1>
            <p className="page-subtitle">{currentNav.subtitle}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to White Mode'}
            >
              {theme === 'light' ? <Moon size={14} /> : <Sun size={14} color="#facc15" />}
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setShowProfileModal(true)}
            >
              <SlidersHorizontal size={14} />
              <span style={{ textTransform: 'capitalize' }}>{state.profile.sex}</span>
              <span style={{ color: 'var(--text-muted)' }}>·</span>
              <span style={{ color: 'var(--accent-emerald)' }}>{GOAL_META[state.profile.goal].shortLabel}</span>
            </button>
          </div>
        </header>

        {activeTab === 'overview' && (
          <OverviewDashboard
            state={state}
            recovery={recovery}
            onNavigate={setActiveTab}
            onStartLocationWorkout={handleStartLocationWorkout}
            onToggleEquipment={handleToggleEquipment}
            onQuickLogWeight={(weightKg) => {
              const latest = [...state.measurements].sort((a, b) => a.date.localeCompare(b.date))[
                state.measurements.length - 1
              ];
              setState((prev) => ({
                ...prev,
                profile: { ...prev.profile, weightKg },
                measurements: [
                  ...prev.measurements,
                  {
                    id: `m-${Date.now()}`,
                    date: formatISODate(0),
                    weightKg,
                    bodyFatPct: latest?.bodyFatPct ?? (prev.profile.sex === 'female' ? 23 : 15),
                    chestCm: latest?.chestCm ?? 100,
                    waistCm: latest?.waistCm ?? 82,
                    hipsCm: latest?.hipsCm ?? 96,
                    armsCm: latest?.armsCm ?? 36,
                    thighsCm: latest?.thighsCm ?? 57,
                    notes: 'Quick weight log',
                  },
                ],
              }));
            }}
            onResumeWorkout={() => setActiveTab('workouts')}
            onOpenOnboarding={() => setShowOnboarding(true)}
          />
        )}

        {activeTab === 'anatomy' && (
          <AnatomyMap
            profile={state.profile}
            recovery={recovery}
            selectedMuscle={selectedMuscle}
            onSelectMuscle={setSelectedMuscle}
            onQuickAddExercise={handleQuickAddExercise}
          />
        )}

        {activeTab === 'workouts' && (
          <WorkoutTracker
            profile={state.profile}
            recovery={recovery}
            onOpenProfile={() => setShowProfileModal(true)}
            workouts={state.workouts}
            latestMeasurement={
              [...state.measurements].sort((a, b) => a.date.localeCompare(b.date))[
                state.measurements.length - 1
              ]
            }
            onQuickBodyCheckIn={(weightKg, bodyFatPct) => {
              const latest = [...state.measurements].sort((a, b) => a.date.localeCompare(b.date))[
                state.measurements.length - 1
              ];
              setState((prev) => ({
                ...prev,
                profile: { ...prev.profile, weightKg },
                measurements: [
                  ...prev.measurements,
                  {
                    id: `m-${Date.now()}`,
                    date: formatISODate(0),
                    weightKg,
                    bodyFatPct,
                    chestCm: latest?.chestCm ?? 100,
                    waistCm: latest?.waistCm ?? 82,
                    hipsCm: latest?.hipsCm ?? 96,
                    armsCm: latest?.armsCm ?? 36,
                    thighsCm: latest?.thighsCm ?? 57,
                    notes: 'Post-workout target check-in',
                  },
                ],
              }));
            }}
            programProgress={state.programProgress}
            equipmentByLocation={state.equipmentByLocation}
            onToggleEquipment={handleToggleEquipment}
            activeDraft={state.activeDraft}
            onDraftChange={setActiveDraft}
            onSaveWorkout={(session) =>
              setState((prev) => {
                const nextProgress = { ...prev.programProgress };
                if (session.location && session.programDay) {
                  nextProgress[session.location] = session.programDay % 4;
                }
                return {
                  ...prev,
                  workouts: [session, ...prev.workouts],
                  activeDraft: null,
                  programProgress: nextProgress,
                };
              })
            }
            onDeleteWorkout={(id) =>
              setState((prev) => ({
                ...prev,
                workouts: prev.workouts.filter((w) => w.id !== id),
              }))
            }
            onSelectMuscle={(m) => {
              setSelectedMuscle(m);
              setActiveTab('anatomy');
            }}
          />
        )}

        {activeTab === 'metrics' && (
          <BodyMetrics
            measurements={state.measurements}
            onAddMeasurement={(entry) =>
              setState((prev) => ({
                ...prev,
                measurements: [...prev.measurements, entry],
              }))
            }
            onDeleteMeasurement={(id) =>
              setState((prev) => ({
                ...prev,
                measurements: prev.measurements.filter((m) => m.id !== id),
              }))
            }
          />
        )}

        {activeTab === 'nutrition' && (
          <NutritionTracker
            nutrition={state.nutrition}
            goals={state.nutritionGoals}
            onAddMeal={(meal) =>
              setState((prev) => ({
                ...prev,
                nutrition: {
                  ...prev.nutrition,
                  meals: [...prev.nutrition.meals, meal],
                },
              }))
            }
            onDeleteMeal={(id) =>
              setState((prev) => ({
                ...prev,
                nutrition: {
                  ...prev.nutrition,
                  meals: prev.nutrition.meals.filter((m) => m.id !== id),
                },
              }))
            }
            onUpdateWater={(deltaMl) =>
              setState((prev) => ({
                ...prev,
                nutrition: {
                  ...prev.nutrition,
                  waterMl: Math.max(0, prev.nutrition.waterMl + deltaMl),
                },
              }))
            }
            onUpdateGoals={(nutritionGoals) =>
              setState((prev) => ({ ...prev, nutritionGoals }))
            }
          />
        )}
      </main>

      {/* Mobile Bottom Navigation with Center Floating Green Start Button */}
      <nav className="mobile-nav" aria-label="Mobile Navigation">
        <button
          className={`mobile-nav-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <LayoutDashboard size={18} />
          <span>Home</span>
        </button>
        <button
          className={`mobile-nav-btn ${activeTab === 'anatomy' ? 'active' : ''}`}
          onClick={() => setActiveTab('anatomy')}
        >
          <Activity size={18} />
          <span>Anatomy</span>
        </button>
        <button
          className="mobile-nav-center"
          onClick={() => setActiveTab('workouts')}
          aria-label="Start or Resume Workout"
        >
          <Dumbbell size={22} />
        </button>
        <button
          className={`mobile-nav-btn ${activeTab === 'metrics' ? 'active' : ''}`}
          onClick={() => setActiveTab('metrics')}
        >
          <Ruler size={18} />
          <span>Body</span>
        </button>
        <button
          className={`mobile-nav-btn ${activeTab === 'nutrition' ? 'active' : ''}`}
          onClick={() => setActiveTab('nutrition')}
        >
          <Utensils size={18} />
          <span>Fuel</span>
        </button>
      </nav>

      {showProfileModal && (
        <ProfileSetupModal
          profile={state.profile}
          onClose={() => setShowProfileModal(false)}
          onSave={(profile, smartNutrition) =>
            setState((prev) => ({
              ...prev,
              profile,
              nutritionGoals: smartNutrition ?? prev.nutritionGoals,
            }))
          }
        />
      )}

      {showOnboarding && (
        <OnboardingWizard
          profile={state.profile}
          equipmentByLocation={state.equipmentByLocation}
          onSkip={() => {
            setState((prev) => ({
              ...prev,
              profile: { ...prev.profile, profileConfigured: true },
            }));
            setShowOnboarding(false);
          }}
          onComplete={(profile, equipmentByLocation, smartNutrition) => {
            setState((prev) => ({
              ...prev,
              profile,
              equipmentByLocation,
              nutritionGoals: smartNutrition,
            }));
            setShowOnboarding(false);
          }}
        />
      )}
    </div>
    </>
  );
}

export default App;
