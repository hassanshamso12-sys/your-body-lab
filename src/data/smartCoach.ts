import type {
  EquipmentId,
  ExperienceLevel,
  FitnessGoal,
  MeasurementEntry,
  MuscleGroupId,
  NutritionGoals,
  TargetFocus,
  UserProfile,
  WorkoutLocation,
} from '../types';
import { EXERCISE_LIBRARY } from './anatomyData';
import type { MuscleFatigueInfo } from './initialState';
import { WORKOUT_PROGRAMS, type ProgramExercise, type ProgramWorkoutDay } from './workoutPrograms';

export const LOCATION_EQUIPMENT_OPTIONS: Record<
  WorkoutLocation,
  { id: EquipmentId; label: string; locked?: boolean }[]
> = {
  home: [
    { id: 'bodyweight', label: 'Bodyweight', locked: true },
    { id: 'dumbbells', label: 'Dumbbells' },
    { id: 'bands', label: 'Resistance Bands' },
    { id: 'pullup-bar', label: 'Pull-Up Bar' },
    { id: 'bench-chair', label: 'Bench / Chair' },
    { id: 'mat', label: 'Yoga Mat' },
  ],
  outdoor: [
    { id: 'walking', label: 'Walking' },
    { id: 'running', label: 'Running / Sprints' },
    { id: 'park-bar', label: 'Park Pull-Up Bar' },
    { id: 'dip-bars', label: 'Parallel Dip Bars' },
    { id: 'bench-stairs', label: 'Bench / Stairs' },
    { id: 'open-space', label: 'Open Space / Turf' },
  ],
  gym: [
    { id: 'barbell', label: 'Barbells' },
    { id: 'dumbbells', label: 'Dumbbells' },
    { id: 'cables', label: 'Cables' },
    { id: 'machines', label: 'Machines' },
  ],
};

export const GOAL_META: Record<
  FitnessGoal,
  {
    label: string;
    shortLabel: string;
    summary: string;
    repStrategy: string;
    restSeconds: number;
    calorieDelta: number;
    proteinPerKg: number;
  }
> = {
  'fat-loss': {
    label: 'Fat Loss & Lean Definition',
    shortLabel: 'Fat Loss',
    summary: 'Higher metabolic density & moderate-high reps to burn fat while protecting lean tissue.',
    repStrategy: '12–15 reps · 60s rest',
    restSeconds: 60,
    calorieDelta: -400,
    proteinPerKg: 2.2,
  },
  'muscle-gain': {
    label: 'Muscle Growth (Hypertrophy)',
    shortLabel: 'Build Muscle',
    summary: 'Controlled eccentric tempo & progressive volume in the optimal hypertrophy zone.',
    repStrategy: '8–12 reps · 90s rest',
    restSeconds: 90,
    calorieDelta: 280,
    proteinPerKg: 2.0,
  },
  strength: {
    label: 'Raw Strength & Power',
    shortLabel: 'Strength',
    summary: 'Heavier compound loading, lower reps, and longer rest for maximal force production.',
    repStrategy: '5–6 reps · 150s rest',
    restSeconds: 150,
    calorieDelta: 150,
    proteinPerKg: 2.0,
  },
  recomp: {
    label: 'Body Recomposition',
    shortLabel: 'Recomp',
    summary: 'Balanced strength & hypertrophy at maintenance calories with high protein intake.',
    repStrategy: '8–12 reps · 75s rest',
    restSeconds: 75,
    calorieDelta: -50,
    proteinPerKg: 2.3,
  },
  athletic: {
    label: 'Athletic Speed, Core & Stamina',
    shortLabel: 'Athletic',
    summary: 'Explosive unilateral strength, core stability, and conditioning for everyday performance.',
    repStrategy: '10–15 reps · 60s rest',
    restSeconds: 60,
    calorieDelta: 100,
    proteinPerKg: 1.9,
  },
};

export const FOCUS_META: Record<TargetFocus, { label: string; bonusExercise: Record<WorkoutLocation, ProgramExercise> }> = {
  'full-body': {
    label: 'Full Body Balance',
    bonusExercise: {
      home: {
        name: 'Hollow Body Forearm Plank',
        primaryMuscle: 'abs',
        secondaryMuscles: ['obliques', 'lower-back'],
        sets: 3,
        reps: 45,
        defaultWeightKg: 0,
        animationType: 'plank',
        cue: 'Total-body tension from heels to shoulders.',
        tempo: 'HOLD',
      },
      outdoor: {
        name: 'Athletic Tempo Squats',
        primaryMuscle: 'quads',
        secondaryMuscles: ['glutes', 'abs'],
        sets: 3,
        reps: 15,
        defaultWeightKg: 0,
        animationType: 'squat',
        cue: 'Smooth full-range athletic depth.',
        tempo: '3-1-1',
      },
      gym: {
        name: 'Romanian Deadlift (RDL)',
        primaryMuscle: 'hamstrings',
        secondaryMuscles: ['glutes', 'lower-back'],
        sets: 3,
        reps: 10,
        defaultWeightKg: 60,
        animationType: 'hinge',
        cue: 'Posterior-chain hinge keeping lats engaged.',
        tempo: '3-1-1',
      },
    },
  },
  'glutes-legs': {
    label: 'Glutes & Lower Body',
    bonusExercise: {
      home: {
        name: 'Glute-Biased Split Squat',
        primaryMuscle: 'glutes',
        secondaryMuscles: ['quads', 'hamstrings'],
        sets: 3,
        reps: 12,
        defaultWeightKg: 0,
        animationType: 'lunge',
        cue: 'Slight forward torso lean to maximize glute stretch at the bottom.',
        tempo: '3-1-1',
      },
      outdoor: {
        name: 'Long-Stride Walking Glute Lunges',
        primaryMuscle: 'glutes',
        secondaryMuscles: ['quads', 'hamstrings'],
        sets: 3,
        reps: 16,
        defaultWeightKg: 0,
        animationType: 'lunge',
        cue: 'Drive strongly through the front heel with tall posture.',
        tempo: '2-1-1',
      },
      gym: {
        name: 'Barbell Hip Thrust / Hinge',
        primaryMuscle: 'glutes',
        secondaryMuscles: ['hamstrings', 'quads'],
        sets: 4,
        reps: 10,
        defaultWeightKg: 80,
        animationType: 'hinge',
        cue: 'Full glute lockout with 1-second isometric squeeze at the top.',
        tempo: '2-1-1',
      },
    },
  },
  'chest-arms': {
    label: 'Chest & Arms',
    bonusExercise: {
      home: {
        name: 'Diamond / Close Push-Ups',
        primaryMuscle: 'triceps',
        secondaryMuscles: ['chest', 'front-delts'],
        sets: 3,
        reps: 12,
        defaultWeightKg: 0,
        animationType: 'pushup',
        cue: 'Keep elbows tucked close to ribs for chest & triceps focus.',
        tempo: '2-1-1',
      },
      outdoor: {
        name: 'Parallel Bar Dips',
        primaryMuscle: 'triceps',
        secondaryMuscles: ['chest', 'front-delts'],
        sets: 3,
        reps: 10,
        defaultWeightKg: 0,
        animationType: 'dip',
        cue: 'Controlled descent to 90° elbow bend, press smoothly.',
        tempo: '2-1-1',
      },
      gym: {
        name: 'Incline Dumbbell Curl',
        primaryMuscle: 'biceps',
        secondaryMuscles: ['forearms'],
        sets: 3,
        reps: 12,
        defaultWeightKg: 12,
        animationType: 'curl',
        cue: 'Keep elbows behind torso for deep biceps stretch.',
        tempo: '2-1-1',
      },
    },
  },
  'back-posture': {
    label: 'Back & Posture',
    bonusExercise: {
      home: {
        name: 'Bent-Over Scapular Row',
        primaryMuscle: 'upper-back',
        secondaryMuscles: ['lats', 'rear-delts'],
        sets: 3,
        reps: 14,
        defaultWeightKg: 10,
        animationType: 'row',
        cue: 'Draw shoulder blades down and back, pause 1s at peak.',
        tempo: '2-1-1',
      },
      outdoor: {
        name: 'Inverted Park Bar Rows',
        primaryMuscle: 'upper-back',
        secondaryMuscles: ['lats', 'biceps'],
        sets: 3,
        reps: 12,
        defaultWeightKg: 0,
        animationType: 'row',
        cue: 'Pull chest to bar with rigid plank alignment.',
        tempo: '2-1-1',
      },
      gym: {
        name: 'Chest-Supported Row',
        primaryMuscle: 'upper-back',
        secondaryMuscles: ['lats', 'rear-delts'],
        sets: 3,
        reps: 12,
        defaultWeightKg: 45,
        animationType: 'row',
        cue: 'Full scapular stretch at bottom, crisp retraction at top.',
        tempo: '2-1-1',
      },
    },
  },
  'core-waist': {
    label: 'Core & Waist',
    bonusExercise: {
      home: {
        name: 'Controlled Lying Leg Raises',
        primaryMuscle: 'abs',
        secondaryMuscles: ['obliques'],
        sets: 3,
        reps: 15,
        defaultWeightKg: 0,
        animationType: 'leg-raise',
        cue: 'Keep lower back flat and control the lowering phase.',
        tempo: '2-1-1',
      },
      outdoor: {
        name: 'Hanging Knee / Leg Raises',
        primaryMuscle: 'abs',
        secondaryMuscles: ['obliques', 'forearms'],
        sets: 3,
        reps: 12,
        defaultWeightKg: 0,
        animationType: 'leg-raise',
        cue: 'Posterior pelvic tilt at the top with zero swing.',
        tempo: '2-1-1',
      },
      gym: {
        name: 'Hanging Leg Raise',
        primaryMuscle: 'abs',
        secondaryMuscles: ['obliques'],
        sets: 3,
        reps: 12,
        defaultWeightKg: 0,
        animationType: 'leg-raise',
        cue: 'Curl hips toward ribs smoothly on each rep.',
        tempo: '2-1-1',
      },
    },
  },
  'shoulders-symmetry': {
    label: 'Shoulders & Symmetry',
    bonusExercise: {
      home: {
        name: 'Lateral Delt Raises',
        primaryMuscle: 'side-delts',
        secondaryMuscles: ['traps'],
        sets: 3,
        reps: 15,
        defaultWeightKg: 5,
        animationType: 'raise',
        cue: 'Lead with elbows in the scapular plane to shoulder height.',
        tempo: '2-1-1',
      },
      outdoor: {
        name: 'Elevated Pike Shoulder Press',
        primaryMuscle: 'front-delts',
        secondaryMuscles: ['side-delts', 'triceps'],
        sets: 3,
        reps: 10,
        defaultWeightKg: 0,
        animationType: 'press',
        cue: 'Controlled descent, strong overhead lockout.',
        tempo: '2-1-1',
      },
      gym: {
        name: 'Cable Lateral Raise',
        primaryMuscle: 'side-delts',
        secondaryMuscles: ['traps'],
        sets: 4,
        reps: 15,
        defaultWeightKg: 8,
        animationType: 'raise',
        cue: 'Constant cable tension through the full arc.',
        tempo: '2-1-1',
      },
    },
  },
};

export interface TargetProgressSummary {
  daysLeft: number;
  weeksLeft: number;
  currentWeightKg: number;
  targetWeightKg: number;
  weightRemainingKg: number;
  weightProgressPct: number;
  currentBodyFatPct: number;
  targetBodyFatPct: number;
  weeklyRateKg: number;
  paceLabel: 'On Track' | 'Ambitious' | 'Reached!';
  weeklyRhythm: number;
  estimatedDateFormatted: string;
  rhythmDeltaLabel: string;
}

export function computeTargetProgress(
  profile: UserProfile,
  latestMeasurement?: MeasurementEntry,
  workoutsThisWeek = 3
): TargetProgressSummary {
  const now = new Date();
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const [y, m, d] = (profile.targetDate || '').split('-').map(Number);
  const targetMid = y && m && d ? new Date(y, m - 1, d).getTime() : todayMid + 84 * 86_400_000;
  const daysLeft = Math.max(0, Math.round((targetMid - todayMid) / 86_400_000));
  const weeksLeft = Math.max(1, +(daysLeft / 7).toFixed(1));

  const currentWeightKg = latestMeasurement?.weightKg ?? profile.weightKg;
  const startWeightKg = profile.startWeightKg || currentWeightKg;
  const targetWeightKg = profile.targetWeightKg || currentWeightKg;

  const totalSpan = Math.abs(targetWeightKg - startWeightKg);
  const remaining = Math.abs(targetWeightKg - currentWeightKg);
  const movedTowardTarget =
    targetWeightKg < startWeightKg
      ? startWeightKg - currentWeightKg
      : currentWeightKg - startWeightKg;

  const weightProgressPct =
    totalSpan < 0.2
      ? 100
      : Math.max(0, Math.min(100, Math.round((movedTowardTarget / totalSpan) * 100)));

  const currentBodyFatPct = latestMeasurement?.bodyFatPct ?? (profile.sex === 'female' ? 23 : 15);
  const targetBodyFatPct = profile.targetBodyFatPct || (profile.sex === 'female' ? 20 : 12);

  const weeklyRateKg = +(remaining / weeksLeft).toFixed(2);
  let paceLabel: TargetProgressSummary['paceLabel'] = 'On Track';
  if (remaining <= 0.3) paceLabel = 'Reached!';
  else if (weeklyRateKg > 0.85) paceLabel = 'Ambitious';

  // Estimate achievement date based on current weekly workout rhythm
  const effectiveRhythm = Math.max(1, workoutsThisWeek);
  const kgPerSession =
    profile.goal === 'fat-loss'
      ? 0.16
      : profile.goal === 'muscle-gain'
      ? 0.08
      : 0.12;
  const estimatedWeeklyKg = Math.max(0.12, effectiveRhythm * kgPerSession);
  const estDaysNeeded =
    remaining <= 0.3 ? 0 : Math.min(730, Math.round((remaining / estimatedWeeklyKg) * 7));
  const estDate = new Date(todayMid + estDaysNeeded * 86_400_000);
  const estimatedDateFormatted =
    remaining <= 0.3
      ? 'Goal Reached!'
      : estDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const diffDays = daysLeft - estDaysNeeded;
  let rhythmDeltaLabel = `At ${effectiveRhythm}×/wk rhythm`;
  if (remaining <= 0.3) {
    rhythmDeltaLabel = 'Target achieved!';
  } else if (diffDays >= 7) {
    rhythmDeltaLabel = `${diffDays}d ahead at ${effectiveRhythm}×/wk`;
  } else if (diffDays <= -7) {
    rhythmDeltaLabel = `+1 session/wk reaches goal faster`;
  } else {
    rhythmDeltaLabel = `Right on pace at ${effectiveRhythm}×/wk`;
  }

  return {
    daysLeft,
    weeksLeft,
    currentWeightKg,
    targetWeightKg,
    weightRemainingKg: +(targetWeightKg - currentWeightKg).toFixed(1),
    weightProgressPct,
    currentBodyFatPct,
    targetBodyFatPct,
    weeklyRateKg,
    paceLabel,
    weeklyRhythm: effectiveRhythm,
    estimatedDateFormatted,
    rhythmDeltaLabel,
  };
}

export interface SmartNutritionPrescription {
  bmr: number;
  tdee: number;
  goals: NutritionGoals;
}

/**
 * Computes personalized BMR, TDEE, calories, macros, and hydration using Mifflin-St Jeor.
 */
export function computeSmartNutrition(profile: UserProfile): SmartNutritionPrescription {
  const sexOffset = profile.sex === 'male' ? 5 : -161;
  const bmr = Math.round(10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age + sexOffset);

  const activityMultiplier: Record<ExperienceLevel, number> = {
    beginner: 1.42,
    intermediate: 1.55,
    advanced: 1.68,
  };
  const tdee = Math.round(bmr * activityMultiplier[profile.experience]);
  const goalCfg = GOAL_META[profile.goal];

  const minCals = profile.sex === 'female' ? 1400 : 1700;
  const calories = Math.max(minCals, Math.round((tdee + goalCfg.calorieDelta) / 10) * 10);
  const proteinG = Math.round(profile.weightKg * goalCfg.proteinPerKg);
  const fatG = Math.round((calories * 0.27) / 9);
  const carbsG = Math.max(80, Math.round((calories - proteinG * 4 - fatG * 9) / 4));
  const waterMl = Math.round((profile.weightKg * 38) / 100) * 100;

  return {
    bmr,
    tdee,
    goals: {
      calories,
      proteinG,
      carbsG,
      fatG,
      waterMl: Math.max(2200, Math.min(4200, waterMl)),
    },
  };
}

export interface TailoredWorkoutDay extends ProgramWorkoutDay {
  restSeconds: number;
  coachingRationale: string;
}

function adaptExerciseToEquipment(
  ex: ProgramExercise,
  location: WorkoutLocation,
  eq: Set<EquipmentId>
): ProgramExercise {
  const n = ex.name.toLowerCase();

  if (location === 'home') {
    const hasDB = eq.has('dumbbells');
    const hasBands = eq.has('bands');
    const hasBar = eq.has('pullup-bar');
    const hasBench = eq.has('bench-chair');

    if (n.includes('pike') && hasDB) {
      return {
        ...ex,
        name: 'Dumbbell Overhead Press',
        defaultWeightKg: 12,
        cue: 'Press dumbbells straight overhead with braced core.',
      };
    }
    if (n.includes('chair') && !hasBench) {
      return hasDB
        ? {
            ...ex,
            name: 'Dumbbell Overhead Triceps Extension',
            animationType: 'press',
            defaultWeightKg: 10,
            cue: 'Keep elbows tucked forward and extend fully overhead.',
          }
        : {
            ...ex,
            name: 'Diamond Close Push-Ups',
            animationType: 'pushup',
            defaultWeightKg: 0,
            cue: 'Hands close under chest to target triceps without a chair.',
          };
    }
    if (n.includes('bodyweight tempo squats') && hasDB) {
      return {
        ...ex,
        name: 'Dumbbell Goblet Squat',
        defaultWeightKg: 16,
        cue: 'Hold one dumbbell at chest height, sit deep with tall torso.',
      };
    }
    if (n.includes('rear-foot') && !hasBench) {
      return {
        ...ex,
        name: hasDB ? 'Dumbbell Reverse Lunges' : 'Bodyweight Reverse Lunges',
        defaultWeightKg: hasDB ? 12 : 0,
        cue: 'Step back softly on the floor, drive up through front heel.',
      };
    }
    if (n.includes('single-leg hip hinge') && hasDB) {
      return {
        ...ex,
        name: 'Dumbbell Romanian Deadlift',
        defaultWeightKg: 16,
        cue: 'Slide dumbbells along thighs while hinging hips straight back.',
      };
    }
    if (n.includes('row')) {
      if (hasBar) {
        return {
          ...ex,
          name: 'Doorway Bar Pull-Ups',
          primaryMuscle: 'lats',
          animationType: 'pullup',
          defaultWeightKg: 0,
          reps: 8,
          cue: 'Depress shoulders and pull chest cleanly toward the bar.',
        };
      }
      if (hasDB) {
        return {
          ...ex,
          name: 'Dumbbell Bent-Over Row',
          defaultWeightKg: 14,
          cue: 'Hinge to 45° and drive dumbbells smoothly toward hips.',
        };
      }
      if (hasBands) {
        return {
          ...ex,
          name: 'Resistance Band Seated Row',
          defaultWeightKg: 0,
          cue: 'Loop band around feet, pull handles to ribs and squeeze 1s.',
        };
      }
      return {
        ...ex,
        name: 'Towel Floor Pull / Back Squeeze',
        defaultWeightKg: 0,
        cue: 'Pull elbows hard toward hips while squeezing shoulder blades.',
      };
    }
    if (n.includes('curl')) {
      if (hasDB) {
        return { ...ex, name: 'Dumbbell Biceps Curl', defaultWeightKg: 10 };
      }
      if (hasBands) {
        return {
          ...ex,
          name: 'Resistance Band Biceps Curl',
          defaultWeightKg: 0,
          cue: 'Stand on band, keep elbows pinned and curl smoothly.',
        };
      }
      return {
        ...ex,
        name: 'Bodyweight Isometric Towel Curl',
        defaultWeightKg: 0,
        cue: 'Create resistance with your opposite leg/towel through full curl.',
      };
    }
    if (n.includes('lateral')) {
      if (hasDB) {
        return { ...ex, name: 'Dumbbell Lateral Raise', defaultWeightKg: 6 };
      }
      if (hasBands) {
        return {
          ...ex,
          name: 'Resistance Band Lateral Raise',
          defaultWeightKg: 0,
          cue: 'Stand on band and raise arms smoothly to shoulder height.',
        };
      }
      return {
        ...ex,
        name: 'Bodyweight Pike Shoulder Press',
        animationType: 'press',
        defaultWeightKg: 0,
        cue: 'No weights needed—press shoulders cleanly in a pike angle.',
      };
    }
    if (n.includes('lying leg raises') && hasBar) {
      return {
        ...ex,
        name: 'Hanging Knee / Leg Raises',
        defaultWeightKg: 0,
        cue: 'Curl pelvis up smoothly from your doorway pull-up bar.',
      };
    }
  }

  if (location === 'outdoor') {
    const hasWalk = eq.has('walking');
    const hasRun = eq.has('running');
    const hasBar = eq.has('park-bar');
    const hasDips = eq.has('dip-bars');
    const hasBench = eq.has('bench-stairs');

    if ((n.includes('pull-up') || n.includes('chin-up')) && !hasBar) {
      if (hasWalk && !hasRun) {
        return {
          ...ex,
          name: 'Brisk Power Walk (20 min)',
          primaryMuscle: 'calves',
          secondaryMuscles: ['glutes', 'hamstrings', 'quads'],
          animationType: 'sprint',
          sets: 1,
          reps: 20,
          defaultWeightKg: 0,
          tempo: 'BRISK',
          cue: 'Tall posture, active arm swing, steady brisk pace (reps = minutes).',
        };
      }
      return {
        ...ex,
        name: 'Outdoor Tempo Push-Ups',
        primaryMuscle: 'chest',
        secondaryMuscles: ['triceps', 'front-delts'],
        animationType: 'pushup',
        defaultWeightKg: 0,
        reps: 14,
        cue: 'Clean full-range push-ups on open ground (no bar required).',
      };
    }

    if (n.includes('inverted park bar') && !hasBar) {
      return hasWalk
        ? {
            ...ex,
            name: 'Incline / Brisk Power Walk (15 min)',
            primaryMuscle: 'glutes',
            secondaryMuscles: ['hamstrings', 'calves'],
            animationType: 'sprint',
            sets: 1,
            reps: 15,
            defaultWeightKg: 0,
            tempo: 'STEADY',
            cue: 'Maintain brisk aerobic stride outdoors (reps = minutes).',
          }
        : {
            ...ex,
            name: 'Walking Outdoor Lunges',
            primaryMuscle: 'quads',
            secondaryMuscles: ['glutes', 'hamstrings'],
            animationType: 'lunge',
            defaultWeightKg: 0,
            reps: 16,
            cue: 'Long controlled strides across open ground.',
          };
    }

    if (n.includes('hanging') && !hasBar) {
      return {
        ...ex,
        name: 'Outdoor Forearm Plank Hold',
        animationType: 'plank',
        reps: 45,
        tempo: 'HOLD',
        cue: 'Rigid core brace on grass or bench (reps = seconds).',
      };
    }

    if (n.includes('parallel bar dips') && !hasDips) {
      return hasBench
        ? {
            ...ex,
            name: 'Park Bench Triceps Dips',
            animationType: 'dip',
            cue: 'Hands on park bench edge, lower smoothly and press up.',
          }
        : {
            ...ex,
            name: 'Close-Grip Ground Push-Ups',
            animationType: 'pushup',
            cue: 'Tuck elbows close to ribs to target triceps & chest.',
          };
    }

    if ((n.includes('bench') || n.includes('curb') || n.includes('step')) && !hasBench) {
      if (n.includes('calf')) {
        return { ...ex, name: 'Single-Leg Standing Calf Raise', cue: 'Press tall onto toes on flat ground.' };
      }
      if (n.includes('push-up')) {
        return { ...ex, name: 'Outdoor Tempo Push-Ups', cue: 'Controlled chest-to-ground push-ups.' };
      }
      return { ...ex, name: 'Walking Lunges', cue: 'Steady athletic lunges on open ground.' };
    }

    if (n.includes('sprint')) {
      if (!hasRun && hasWalk) {
        return {
          ...ex,
          name: 'Brisk Power Walk Intervals (20 min)',
          primaryMuscle: 'calves',
          secondaryMuscles: ['glutes', 'hamstrings', 'quads'],
          sets: 1,
          reps: 20,
          tempo: 'BRISK',
          cue: 'Alternate 2 min fast power walk with 1 min easy pace (reps = min).',
        };
      }
      if (hasRun && !hasWalk) {
        return {
          ...ex,
          name: 'Outdoor Run / Sprint Intervals',
          cue: 'Build to 85% speed, jog/walk back to recover.',
        };
      }
    }
  }

  if (location === 'gym') {
    const hasBarbell = eq.has('barbell');
    const hasCables = eq.has('cables');
    if (n.includes('barbell') || n.includes('back squat') || n.includes('romanian')) {
      if (!hasBarbell && eq.has('dumbbells')) {
        return {
          ...ex,
          name: ex.name.replace(/Barbell|High-Bar Back/i, 'Dumbbell'),
          defaultWeightKg: Math.max(10, Math.round((ex.defaultWeightKg * 0.45) / 2.5) * 2.5),
          cue: `Dumbbell version: ${ex.cue}`,
        };
      }
    }
    if (n.includes('cable') && !hasCables) {
      return {
        ...ex,
        name: ex.name.replace(/Cable/i, 'Dumbbell'),
        cue: `Dumbbell alternative: ${ex.cue}`,
      };
    }
  }

  return ex;
}

/**
 * Tailors the 4-day Home / Outdoor / Gym workout cycle to the user's
 * sex, goal, experience level, target focus areas, and available equipment.
 */
export function getTailoredProgram(
  location: WorkoutLocation,
  profile: UserProfile,
  availableEquipment?: EquipmentId[]
): TailoredWorkoutDay[] {
  const baseDays = WORKOUT_PROGRAMS[location];
  const goalCfg = GOAL_META[profile.goal];
  const eqSet = new Set<EquipmentId>(
    availableEquipment && availableEquipment.length > 0
      ? availableEquipment
      : LOCATION_EQUIPMENT_OPTIONS[location].map((o) => o.id)
  );

  const weightScale =
    (profile.sex === 'female' ? 0.65 : 1.0) *
    (profile.experience === 'beginner' ? 0.7 : profile.experience === 'advanced' ? 1.2 : 1.0);

  const setAdjust =
    profile.experience === 'beginner' ? -1 : profile.experience === 'advanced' ? 1 : 0;

  const primaryFocus = profile.focusAreas[0] ?? 'full-body';

  return baseDays.map((day) => {
    const adjustedExercises: ProgramExercise[] = day.exercises.map((rawEx) => {
      const ex = adaptExerciseToEquipment(rawEx, location, eqSet);
      const isTimedHold =
        ex.tempo === 'HOLD' ||
        ex.tempo === 'FAST' ||
        ex.tempo === 'EXPLOSIVE' ||
        ex.tempo === 'BRISK' ||
        ex.tempo === 'STEADY';

      let reps = ex.reps;
      let tempo = ex.tempo;
      if (!isTimedHold) {
        if (profile.goal === 'strength') {
          reps = Math.max(5, Math.min(8, Math.round(ex.reps * 0.65)));
          tempo = '3-1-1';
        } else if (profile.goal === 'fat-loss') {
          reps = Math.min(18, Math.round(ex.reps * 1.25));
          tempo = '2-0-1';
        } else if (profile.goal === 'athletic') {
          reps = Math.max(8, Math.min(15, ex.reps));
          tempo = '2-0-X';
        }
      }

      const scaledWeight =
        ex.defaultWeightKg === 0
          ? 0
          : Math.max(2.5, Math.round((ex.defaultWeightKg * weightScale) / 2.5) * 2.5);

      const sets = isTimedHold && ex.sets === 1 ? 1 : Math.max(2, Math.min(5, ex.sets + setAdjust));

      return {
        ...ex,
        sets,
        reps,
        tempo,
        defaultWeightKg: scaledWeight,
      };
    });

    // Inject tailored priority finisher adapted to available equipment
    if (primaryFocus !== 'full-body') {
      const bonus = adaptExerciseToEquipment(
        FOCUS_META[primaryFocus].bonusExercise[location],
        location,
        eqSet
      );
      const alreadyHas = adjustedExercises.some(
        (e) => e.name.toLowerCase() === bonus.name.toLowerCase()
      );
      if (!alreadyHas) {
        const scaledBonusWeight =
          bonus.defaultWeightKg === 0
            ? 0
            : Math.max(2.5, Math.round((bonus.defaultWeightKg * weightScale) / 2.5) * 2.5);
        adjustedExercises.push({
          ...bonus,
          defaultWeightKg: scaledBonusWeight,
          cue: `[${FOCUS_META[primaryFocus].label}] ${bonus.cue}`,
        });
      }
    }

    // If Outdoor + Walking is selected and no walk/run exercise is in the day yet, add a crisp finisher walk/run
    if (location === 'outdoor' && (eqSet.has('walking') || eqSet.has('running'))) {
      const hasCardio = adjustedExercises.some((e) => e.animationType === 'sprint');
      if (!hasCardio) {
        adjustedExercises.push({
          name: eqSet.has('running') ? 'Outdoor Easy Run (15 min)' : 'Outdoor Brisk Walk (20 min)',
          primaryMuscle: 'calves',
          secondaryMuscles: ['glutes', 'hamstrings', 'quads'],
          sets: 1,
          reps: eqSet.has('running') ? 15 : 20,
          defaultWeightKg: 0,
          animationType: 'sprint',
          tempo: eqSet.has('running') ? 'RUN' : 'WALK',
          cue: eqSet.has('running')
            ? 'Conversational outdoor jog to build aerobic base (reps = min).'
            : 'Brisk outdoor walk for active recovery & fat burn (reps = min).',
        });
      }
    }

    return {
      ...day,
      exercises: adjustedExercises,
      restSeconds: goalCfg.restSeconds,
      coachingRationale: `${goalCfg.shortLabel} · ${goalCfg.repStrategy} · ${FOCUS_META[primaryFocus].label}`,
    };
  });
}

export interface DailySplitPlan {
  id: string;
  label: string;
  title: string;
  focus: string;
  targetMuscles: MuscleGroupId[];
  recommendedMuscleCountLabel: string;
  avgFreshnessPct: number;
  isSmartPick: boolean;
  reason: string;
  estimatedMin: number;
  restSeconds: number;
  exercises: ProgramExercise[];
}

interface SplitTemplate {
  id: string;
  label: string;
  focus: string;
  muscles: MuscleGroupId[];
  preferredFor: ('beginner' | 'fat-loss' | 'athletic' | 'muscle-gain' | 'strength' | 'recomp')[];
}

const DAILY_SPLIT_TEMPLATES: SplitTemplate[] = [
  {
    id: 'full-body',
    label: 'Full Body',
    focus: 'Full Body · Chest, Back, Legs & Core',
    muscles: ['quads', 'chest', 'lats', 'hamstrings', 'front-delts', 'abs'],
    preferredFor: ['beginner', 'fat-loss', 'athletic'],
  },
  {
    id: 'chest-shoulders-triceps',
    label: 'Chest, Shoulders & Triceps',
    focus: 'Chest, Shoulders & Triceps',
    muscles: ['chest', 'front-delts', 'side-delts', 'triceps'],
    preferredFor: ['muscle-gain', 'strength', 'recomp'],
  },
  {
    id: 'back-biceps',
    label: 'Back, Rear Delts & Biceps',
    focus: 'Back, Rear Delts & Biceps',
    muscles: ['lats', 'upper-back', 'rear-delts', 'biceps'],
    preferredFor: ['muscle-gain', 'strength', 'recomp'],
  },
  {
    id: 'legs-glutes',
    label: 'Legs, Glutes & Calves',
    focus: 'Quads, Hamstrings, Glutes & Calves',
    muscles: ['quads', 'hamstrings', 'glutes', 'calves'],
    preferredFor: ['muscle-gain', 'strength', 'recomp', 'fat-loss', 'athletic'],
  },
  {
    id: 'shoulders-arms-core',
    label: 'Shoulders, Arms & Core',
    focus: 'Shoulders, Biceps, Triceps & Core',
    muscles: ['side-delts', 'biceps', 'triceps', 'abs', 'obliques'],
    preferredFor: ['muscle-gain', 'recomp'],
  },
];

function buildExercisesForMuscles(
  muscles: MuscleGroupId[],
  location: WorkoutLocation,
  profile: UserProfile,
  eqSet: Set<EquipmentId>
): ProgramExercise[] {
  const weightScale =
    (profile.sex === 'female' ? 0.65 : 1.0) *
    (profile.experience === 'beginner' ? 0.7 : profile.experience === 'advanced' ? 1.2 : 1.0);
  const setAdjust =
    profile.experience === 'beginner' ? -1 : profile.experience === 'advanced' ? 1 : 0;

  // Match presets from EXERCISE_LIBRARY for this location & stage
  const locCandidates = EXERCISE_LIBRARY.filter((ex) => {
    if (!ex.locations.includes(location)) return false;
    // Equipment matching for gym machines vs barbells vs cables
    if (location === 'gym') {
      const eqName = ex.equipment.toLowerCase();
      if (eqName.includes('barbell') && !eqSet.has('barbell') && !eqSet.has('dumbbells')) return false;
      if (eqName.includes('machine') && !eqSet.has('machines') && !eqSet.has('cables')) return false;
    }
    return true;
  });

  const chosen: ProgramExercise[] = [];
  const usedNames = new Set<string>();

  const targetCount = 6;

  // First pass: pick 1 best primary exercise per target muscle
  for (const m of muscles) {
    if (chosen.length >= targetCount) break;
    const match =
      locCandidates.find(
        (ex) =>
          ex.primaryMuscle === m &&
          ex.stages.includes(profile.experience) &&
          !usedNames.has(ex.name)
      ) ??
      locCandidates.find((ex) => ex.primaryMuscle === m && !usedNames.has(ex.name));

    if (match) {
      usedNames.add(match.name);
      const raw: ProgramExercise = {
        name: match.name,
        primaryMuscle: match.primaryMuscle,
        secondaryMuscles: match.secondaryMuscles,
        sets: match.defaultSets,
        reps: match.defaultReps,
        defaultWeightKg: match.equipment.toLowerCase().includes('bodyweight') ? 0 : 25,
        animationType: match.animationType,
        cue: match.cue,
        tempo: '2-1-1',
      };
      chosen.push(adaptExerciseToEquipment(raw, location, eqSet));
    }
  }

  // Second pass: top up to 5-6 exercises with secondary/accessory exercises for those same muscles
  for (const m of muscles) {
    if (chosen.length >= targetCount) break;
    const extra = locCandidates.find(
      (ex) =>
        (ex.primaryMuscle === m || ex.secondaryMuscles.includes(m)) &&
        !usedNames.has(ex.name)
    );
    if (extra) {
      usedNames.add(extra.name);
      const raw: ProgramExercise = {
        name: extra.name,
        primaryMuscle: extra.primaryMuscle,
        secondaryMuscles: extra.secondaryMuscles,
        sets: extra.defaultSets,
        reps: extra.defaultReps,
        defaultWeightKg: extra.equipment.toLowerCase().includes('bodyweight') ? 0 : 20,
        animationType: extra.animationType,
        cue: extra.cue,
        tempo: '2-1-1',
      };
      chosen.push(adaptExerciseToEquipment(raw, location, eqSet));
    }
  }

  // Apply goal-based reps, sets & weight scaling
  return chosen.map((ex) => {
    const isTimed = ex.tempo === 'HOLD' || ex.tempo === 'FAST' || ex.tempo === 'BRISK' || ex.tempo === 'EXPLOSIVE';
    let reps = ex.reps;
    if (!isTimed) {
      if (profile.goal === 'strength') reps = Math.max(5, Math.min(8, Math.round(ex.reps * 0.7)));
      else if (profile.goal === 'fat-loss') reps = Math.min(18, Math.round(ex.reps * 1.2));
    }
    const sets = Math.max(2, Math.min(5, ex.sets + setAdjust));
    const defaultWeightKg =
      ex.defaultWeightKg === 0
        ? 0
        : Math.max(2.5, Math.round((ex.defaultWeightKg * weightScale) / 2.5) * 2.5);
    return { ...ex, sets, reps, defaultWeightKg };
  });
}

/**
 * Smart Daily Planner: calculates the optimal number of muscles to train today
 * and ranks all muscle splits by live recovery %, stage, goal, and equipment.
 */
export function getSmartDailyPlans(
  location: WorkoutLocation,
  profile: UserProfile,
  recovery: Record<MuscleGroupId, MuscleFatigueInfo>,
  workoutsCount: number,
  availableEquipment?: EquipmentId[]
): DailySplitPlan[] {
  const goalCfg = GOAL_META[profile.goal];
  const eqSet = new Set<EquipmentId>(
    availableEquipment && availableEquipment.length > 0
      ? availableEquipment
      : LOCATION_EQUIPMENT_OPTIONS[location].map((o) => o.id)
  );

  // Recommend optimal muscle count per session based on stage & goal
  const recommendedMuscleCountLabel =
    workoutsCount === 0
      ? 'Full Body (Day 1)'
      : profile.experience === 'beginner' || profile.goal === 'fat-loss' || profile.goal === 'athletic'
      ? '4–5 muscles / session'
      : profile.experience === 'advanced' || profile.goal === 'strength'
      ? '2–3 focused muscles / session'
      : '3–4 synergistic muscles / session';

  const scored = DAILY_SPLIT_TEMPLATES.map((tpl) => {
    const avgFreshnessPct = Math.round(
      tpl.muscles.reduce((sum, m) => sum + (recovery[m]?.recoveryPct ?? 100), 0) /
        tpl.muscles.length
    );

    // Score = freshness + goal/stage alignment + Day 1 Full Body rule
    let score = avgFreshnessPct;
    if (workoutsCount === 0 && tpl.id === 'full-body') score += 60;
    if (tpl.preferredFor.includes(profile.goal)) score += 12;
    if (profile.experience === 'beginner' && tpl.id === 'full-body') score += 15;
    if (profile.experience !== 'beginner' && workoutsCount > 0 && tpl.id === 'full-body') {
      score -= 8; // Encourage targeted splits on Day 2+
    }

    const exercises = buildExercisesForMuscles(tpl.muscles, location, profile, eqSet);
    const estimatedMin = Math.max(28, exercises.length * 8);

    const reason =
      workoutsCount === 0 && tpl.id === 'full-body'
        ? 'Day 1 starts with Full Body to activate all major muscles.'
        : `${tpl.muscles.length} fresh muscles (${avgFreshnessPct}% recovered) · optimal for ${profile.experience} ${goalCfg.shortLabel.toLowerCase()}.`;

    return {
      score,
      plan: {
        id: tpl.id,
        label: tpl.label,
        title: `Today · ${tpl.label}`,
        focus: tpl.focus,
        targetMuscles: tpl.muscles,
        recommendedMuscleCountLabel,
        avgFreshnessPct,
        isSmartPick: false,
        reason,
        estimatedMin,
        restSeconds: goalCfg.restSeconds,
        exercises,
      } as DailySplitPlan,
    };
  });

  // Mark the highest-scoring split as Today's Smart Pick
  let bestIdx = 0;
  for (let i = 1; i < scored.length; i++) {
    if (scored[i].score > scored[bestIdx].score) bestIdx = i;
  }
  scored[bestIdx].plan.isSmartPick = true;

  // Put Smart Pick first, then remaining splits sorted by freshness
  const best = scored[bestIdx].plan;
  const rest = scored
    .filter((_, idx) => idx !== bestIdx)
    .sort((a, b) => b.plan.avgFreshnessPct - a.plan.avgFreshnessPct)
    .map((s) => s.plan);

  return [best, ...rest];
}
