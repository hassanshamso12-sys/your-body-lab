export type AppTab = 'overview' | 'anatomy' | 'workouts' | 'metrics' | 'nutrition';

export type WorkoutLocation = 'home' | 'outdoor' | 'gym';

export type EquipmentId =
  | 'bodyweight'
  | 'dumbbells'
  | 'bands'
  | 'pullup-bar'
  | 'bench-chair'
  | 'mat'
  | 'walking'
  | 'running'
  | 'park-bar'
  | 'dip-bars'
  | 'bench-stairs'
  | 'open-space'
  | 'barbell'
  | 'cables'
  | 'machines';

export type BiologicalSex = 'male' | 'female';

export type FitnessGoal = 'fat-loss' | 'muscle-gain' | 'strength' | 'recomp' | 'athletic';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type TargetFocus =
  | 'full-body'
  | 'glutes-legs'
  | 'chest-arms'
  | 'back-posture'
  | 'core-waist'
  | 'shoulders-symmetry';

export interface UserProfile {
  name: string;
  sex: BiologicalSex;
  age: number;
  heightCm: number;
  weightKg: number;
  startWeightKg: number;
  targetWeightKg: number;
  targetBodyFatPct: number;
  targetDate: string; // YYYY-MM-DD
  experience: ExperienceLevel;
  goal: FitnessGoal;
  focusAreas: TargetFocus[];
  preferredLocation: WorkoutLocation;
  profileConfigured: boolean;
}

export type AnimationType =
  | 'pushup'
  | 'squat'
  | 'pullup'
  | 'lunge'
  | 'plank'
  | 'row'
  | 'press'
  | 'hinge'
  | 'curl'
  | 'raise'
  | 'dip'
  | 'sprint'
  | 'leg-raise'
  | 'calf-raise';

export type MuscleGroupId =
  | 'chest'
  | 'front-delts'
  | 'side-delts'
  | 'rear-delts'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'traps'
  | 'lats'
  | 'upper-back'
  | 'lower-back';

export interface ExercisePreset {
  id: string;
  name: string;
  primaryMuscle: MuscleGroupId;
  secondaryMuscles: MuscleGroupId[];
  equipment: string;
  defaultSets: number;
  defaultReps: number;
  cue: string;
  animationType: AnimationType;
  locations: WorkoutLocation[];
  stages: ExperienceLevel[];
}

export interface MuscleInfo {
  id: MuscleGroupId;
  name: string;
  scientificName: string;
  region: 'Upper Body' | 'Core' | 'Lower Body';
  views: ('front' | 'back')[];
  functionSummary: string;
  recoveryHours: number;
  mobilityTip: string;
}

export interface WorkoutSet {
  id: string;
  weightKg: number;
  reps: number;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  primaryMuscle: MuscleGroupId;
  secondaryMuscles: MuscleGroupId[];
  animationType?: AnimationType;
  cue?: string;
  sets: WorkoutSet[];
}

export interface WorkoutSession {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  durationMin: number;
  location?: WorkoutLocation;
  programDay?: number;
  exercises: WorkoutExercise[];
  notes?: string;
}

export interface MeasurementEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  bodyFatPct: number;
  chestCm: number;
  waistCm: number;
  hipsCm: number;
  armsCm: number;
  thighsCm: number;
  notes?: string;
}

export type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealEntry {
  id: string;
  name: string;
  category: MealCategory;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  serving: string;
}

export interface NutritionGoals {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterMl: number;
}

export interface NutritionLog {
  date: string;
  meals: MealEntry[];
  waterMl: number;
}

export interface ActiveWorkoutDraft {
  title: string;
  date: string;
  durationMin: number;
  location?: WorkoutLocation;
  programDay?: number;
  exercises: WorkoutExercise[];
  notes: string;
}

export interface BodyLabState {
  profile: UserProfile;
  workouts: WorkoutSession[];
  activeDraft: ActiveWorkoutDraft | null;
  measurements: MeasurementEntry[];
  nutrition: NutritionLog;
  nutritionGoals: NutritionGoals;
  programProgress: Record<WorkoutLocation, number>;
  equipmentByLocation: Record<WorkoutLocation, EquipmentId[]>;
}
