import type { BodyLabState, MuscleGroupId, WorkoutSession } from '../types';

export function formatISODate(daysAgo = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export function formatFutureISODate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

export function createInitialState(): BodyLabState {
  return {
    profile: {
      name: 'Athlete',
      sex: 'male',
      age: 28,
      heightCm: 178,
      weightKg: 77.4,
      startWeightKg: 79.4,
      targetWeightKg: 74.0,
      targetBodyFatPct: 12.5,
      targetDate: formatFutureISODate(84),
      experience: 'intermediate',
      goal: 'recomp',
      focusAreas: ['full-body'],
      preferredLocation: 'home',
      profileConfigured: false,
    },
    activeDraft: null,
    workouts: [
      {
        id: 'w-1',
        title: 'Gym Day 1 · Upper Push & Core',
        date: formatISODate(0),
        durationMin: 58,
        location: 'gym',
        programDay: 1,
        notes: 'Felt strong on incline press; bumped top set by 2.5kg.',
        exercises: [
          {
            id: 'ex-1',
            name: 'Incline Dumbbell Press',
            primaryMuscle: 'chest',
            secondaryMuscles: ['front-delts', 'triceps'],
            sets: [
              { id: 's-1', weightKg: 30, reps: 10, completed: true },
              { id: 's-2', weightKg: 32.5, reps: 10, completed: true },
              { id: 's-3', weightKg: 32.5, reps: 9, completed: true },
              { id: 's-4', weightKg: 30, reps: 10, completed: true },
            ],
          },
          {
            id: 'ex-2',
            name: 'Cable Lateral Raise',
            primaryMuscle: 'side-delts',
            secondaryMuscles: ['traps'],
            sets: [
              { id: 's-5', weightKg: 10, reps: 15, completed: true },
              { id: 's-6', weightKg: 10, reps: 14, completed: true },
              { id: 's-7', weightKg: 10, reps: 14, completed: true },
            ],
          },
          {
            id: 'ex-3',
            name: 'Overhead Cable Triceps Extension',
            primaryMuscle: 'triceps',
            secondaryMuscles: [],
            sets: [
              { id: 's-8', weightKg: 25, reps: 12, completed: true },
              { id: 's-9', weightKg: 25, reps: 12, completed: true },
              { id: 's-10', weightKg: 27.5, reps: 10, completed: true },
            ],
          },
          {
            id: 'ex-4',
            name: 'Hanging Leg Raise',
            primaryMuscle: 'abs',
            secondaryMuscles: ['obliques', 'forearms'],
            sets: [
              { id: 's-11', weightKg: 0, reps: 12, completed: true },
              { id: 's-12', weightKg: 0, reps: 12, completed: true },
              { id: 's-13', weightKg: 0, reps: 11, completed: true },
            ],
          },
        ],
      },
      {
        id: 'w-2',
        title: 'Lower Strength & Posterior Chain',
        date: formatISODate(2),
        durationMin: 64,
        notes: 'Solid depth on squats, crisp RDL hinge.',
        exercises: [
          {
            id: 'ex-5',
            name: 'High-Bar Back Squat',
            primaryMuscle: 'quads',
            secondaryMuscles: ['glutes', 'lower-back', 'abs'],
            sets: [
              { id: 's-14', weightKg: 95, reps: 6, completed: true },
              { id: 's-15', weightKg: 100, reps: 6, completed: true },
              { id: 's-16', weightKg: 100, reps: 6, completed: true },
              { id: 's-17', weightKg: 100, reps: 5, completed: true },
            ],
          },
          {
            id: 'ex-6',
            name: 'Romanian Deadlift (RDL)',
            primaryMuscle: 'hamstrings',
            secondaryMuscles: ['glutes', 'lower-back', 'forearms'],
            sets: [
              { id: 's-18', weightKg: 85, reps: 8, completed: true },
              { id: 's-19', weightKg: 90, reps: 8, completed: true },
              { id: 's-20', weightKg: 90, reps: 8, completed: true },
            ],
          },
          {
            id: 'ex-7',
            name: 'Standing Calf Raise',
            primaryMuscle: 'calves',
            secondaryMuscles: [],
            sets: [
              { id: 's-21', weightKg: 60, reps: 15, completed: true },
              { id: 's-22', weightKg: 60, reps: 15, completed: true },
              { id: 's-23', weightKg: 65, reps: 14, completed: true },
            ],
          },
        ],
      },
      {
        id: 'w-3',
        title: 'Upper Pull & Posture',
        date: formatISODate(4),
        durationMin: 52,
        exercises: [
          {
            id: 'ex-8',
            name: 'Weighted Pull-Ups',
            primaryMuscle: 'lats',
            secondaryMuscles: ['biceps', 'upper-back', 'forearms'],
            sets: [
              { id: 's-24', weightKg: 10, reps: 8, completed: true },
              { id: 's-25', weightKg: 10, reps: 8, completed: true },
              { id: 's-26', weightKg: 10, reps: 7, completed: true },
            ],
          },
          {
            id: 'ex-9',
            name: 'Chest-Supported Row',
            primaryMuscle: 'upper-back',
            secondaryMuscles: ['lats', 'rear-delts', 'biceps'],
            sets: [
              { id: 's-27', weightKg: 55, reps: 10, completed: true },
              { id: 's-28', weightKg: 60, reps: 10, completed: true },
              { id: 's-29', weightKg: 60, reps: 10, completed: true },
            ],
          },
          {
            id: 'ex-10',
            name: 'Incline Dumbbell Curl',
            primaryMuscle: 'biceps',
            secondaryMuscles: ['forearms'],
            sets: [
              { id: 's-30', weightKg: 14, reps: 12, completed: true },
              { id: 's-31', weightKg: 14, reps: 11, completed: true },
              { id: 's-32', weightKg: 14, reps: 10, completed: true },
            ],
          },
        ],
      },
    ],
    measurements: [
      {
        id: 'm-1',
        date: formatISODate(42),
        weightKg: 79.4,
        bodyFatPct: 16.8,
        chestCm: 101.0,
        waistCm: 84.5,
        hipsCm: 98.0,
        armsCm: 36.2,
        thighsCm: 57.5,
        notes: 'Baseline lab check-in',
      },
      {
        id: 'm-2',
        date: formatISODate(35),
        weightKg: 79.0,
        bodyFatPct: 16.4,
        chestCm: 101.2,
        waistCm: 83.9,
        hipsCm: 97.8,
        armsCm: 36.3,
        thighsCm: 57.6,
      },
      {
        id: 'm-3',
        date: formatISODate(28),
        weightKg: 78.6,
        bodyFatPct: 16.0,
        chestCm: 101.5,
        waistCm: 83.2,
        hipsCm: 97.5,
        armsCm: 36.5,
        thighsCm: 57.8,
      },
      {
        id: 'm-4',
        date: formatISODate(21),
        weightKg: 78.3,
        bodyFatPct: 15.6,
        chestCm: 101.8,
        waistCm: 82.6,
        hipsCm: 97.3,
        armsCm: 36.6,
        thighsCm: 58.0,
      },
      {
        id: 'm-5',
        date: formatISODate(14),
        weightKg: 77.9,
        bodyFatPct: 15.2,
        chestCm: 102.0,
        waistCm: 82.0,
        hipsCm: 97.0,
        armsCm: 36.8,
        thighsCm: 58.1,
      },
      {
        id: 'm-6',
        date: formatISODate(7),
        weightKg: 77.6,
        bodyFatPct: 14.9,
        chestCm: 102.2,
        waistCm: 81.5,
        hipsCm: 96.8,
        armsCm: 36.9,
        thighsCm: 58.3,
      },
      {
        id: 'm-7',
        date: formatISODate(0),
        weightKg: 77.4,
        bodyFatPct: 14.6,
        chestCm: 102.5,
        waistCm: 81.1,
        hipsCm: 96.7,
        armsCm: 37.1,
        thighsCm: 58.5,
        notes: 'Morning fasted weigh-in; waist down 3.4cm over 6 weeks.',
      },
    ],
    nutritionGoals: {
      calories: 2450,
      proteinG: 185,
      carbsG: 260,
      fatG: 72,
      waterMl: 3000,
    },
    nutrition: {
      date: formatISODate(0),
      waterMl: 1750,
      meals: [
        {
          id: 'meal-1',
          name: 'Greek Yogurt & Berry Protein Bowl',
          category: 'breakfast',
          calories: 340,
          proteinG: 32,
          carbsG: 36,
          fatG: 7,
          serving: '1 bowl (300g)',
        },
        {
          id: 'meal-2',
          name: 'Grilled Chicken, Jasmine Rice & Greens',
          category: 'lunch',
          calories: 620,
          proteinG: 54,
          carbsG: 66,
          fatG: 14,
          serving: '1 bowl (420g)',
        },
        {
          id: 'meal-3',
          name: 'Whey Isolate Shake + Banana',
          category: 'snack',
          calories: 245,
          proteinG: 29,
          carbsG: 29,
          fatG: 2,
          serving: '1 shake + 1 med',
        },
      ],
    },
    programProgress: {
      home: 0,
      outdoor: 0,
      gym: 1,
    },
    equipmentByLocation: {
      home: ['bodyweight', 'mat'],
      outdoor: ['walking', 'open-space', 'bench-stairs'],
      gym: ['barbell', 'dumbbells', 'cables', 'machines'],
    },
  };
}

export interface MuscleFatigueInfo {
  recoveryPct: number; // 0..100 (100 = fully recovered)
  recentSets: number;
  lastTrainedDaysAgo: number | null;
  status: 'fresh' | 'recovering' | 'trained' | 'peak';
}

export function computeMuscleRecovery(
  workouts: WorkoutSession[],
  muscleRecoveryHours: Record<MuscleGroupId, number>
): Record<MuscleGroupId, MuscleFatigueInfo> {
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const msPerDay = 86_400_000;

  const result = {} as Record<MuscleGroupId, MuscleFatigueInfo>;
  const muscleIds = Object.keys(muscleRecoveryHours) as MuscleGroupId[];

  for (const m of muscleIds) {
    let fatigueScore = 0;
    let recentSets = 0;
    let lastTrainedDaysAgo: number | null = null;
    const recoveryDays = Math.max(1, muscleRecoveryHours[m] / 24);

    for (const w of workouts) {
      const [y, mo, d] = w.date.split('-').map(Number);
      const wTime = new Date(y, mo - 1, d).getTime();
      const daysAgo = Math.max(0, Math.round((todayMidnight - wTime) / msPerDay));
      if (daysAgo > 7) continue;

      for (const ex of w.exercises) {
        const completedSets = ex.sets.filter((s) => s.completed).length || ex.sets.length;
        let weight = 0;
        if (ex.primaryMuscle === m) weight = 1;
        else if (ex.secondaryMuscles.includes(m)) weight = 0.45;

        if (weight > 0 && completedSets > 0) {
          recentSets += Math.round(completedSets * weight);
          if (lastTrainedDaysAgo === null || daysAgo < lastTrainedDaysAgo) {
            lastTrainedDaysAgo = daysAgo;
          }
          // Decay fatigue over recovery window
          const decay = Math.max(0, 1 - daysAgo / (recoveryDays + 1.2));
          fatigueScore += completedSets * weight * 16 * decay;
        }
      }
    }

    const clampedFatigue = Math.min(95, Math.round(fatigueScore));
    const recoveryPct = Math.max(5, 100 - clampedFatigue);
    let status: MuscleFatigueInfo['status'] = 'fresh';
    if (recoveryPct < 40) status = 'peak';
    else if (recoveryPct < 68) status = 'trained';
    else if (recoveryPct < 90) status = 'recovering';

    result[m] = {
      recoveryPct,
      recentSets,
      lastTrainedDaysAgo,
      status,
    };
  }

  return result;
}
