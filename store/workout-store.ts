import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type WorkoutPhase = "planning" | "active" | "paused" | "completed";

export interface WorkoutSet {
  id: string;
  reps: string;
  weight: string;
  weightUnit: "kg" | "lbs";
  isCompleted: boolean;
}

export interface WorkoutExercise {
  id: string;
  sanityId: string;
  name: string;
  sets: WorkoutSet[];
}

interface WorkoutStore {
  // State
  workoutExercises: WorkoutExercise[];
  weightUnit: "kg" | "lbs";
  workoutPhase: WorkoutPhase;
  elapsedSeconds: number;
  startTime: number | null;

  // Session actions
  startWorkoutSession: () => void;
  pauseWorkoutSession: () => void;
  resumeWorkoutSession: () => void;
  updateElapsedTime: (seconds: number) => void;

  // Exercise actions
  addExerciseToWorkout: (exercise: { name: string; sanityId: string }) => void;
  removeExerciseFromWorkout: (exerciseId: string) => void;
  setWorkoutExercises: (
    exercises:
      | WorkoutExercise[]
      | ((prev: WorkoutExercise[]) => WorkoutExercise[]),
  ) => void;

  // Set actions
  addSetToExercise: (exerciseId: string) => void;
  removeSetFromExercise: (exerciseId: string, setId: string) => void;
  updateSet: (
    exerciseId: string,
    setId: string,
    updates: Partial<WorkoutSet>,
  ) => void;
  toggleSetCompletion: (exerciseId: string, setId: string) => void;

  // Settings
  setWeightUnit: (unit: "kg" | "lbs") => void;
  resetWorkout: () => void;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

export const useWorkoutStore = create<WorkoutStore>()(
  persist(
    (set, get) => ({
      // Initial state
      workoutExercises: [],
      weightUnit: "kg",
      workoutPhase: "planning",
      elapsedSeconds: 0,
      startTime: null,

      // Session actions
      startWorkoutSession: () => {
        set({
          workoutPhase: "active",
          startTime: Date.now(),
          elapsedSeconds: 0,
        });
      },

      pauseWorkoutSession: () => {
        set({ workoutPhase: "paused" });
      },

      resumeWorkoutSession: () => {
        set({
          workoutPhase: "active",
          startTime: Date.now() - get().elapsedSeconds * 1000,
        });
      },

      updateElapsedTime: (seconds) => {
        set({ elapsedSeconds: seconds });
      },

      // Exercise actions
      addExerciseToWorkout: (exercise) => {
        const newExercise: WorkoutExercise = {
          id: generateId(),
          sanityId: exercise.sanityId,
          name: exercise.name,
          sets: [
            {
              id: generateId(),
              reps: "",
              weight: "",
              weightUnit: get().weightUnit,
              isCompleted: false,
            },
          ],
        };
        set((state) => ({
          workoutExercises: [...state.workoutExercises, newExercise],
        }));
      },

      removeExerciseFromWorkout: (exerciseId) => {
        set((state) => ({
          workoutExercises: state.workoutExercises.filter(
            (ex) => ex.id !== exerciseId,
          ),
        }));
      },

      setWorkoutExercises: (exercises) => {
        set((state) => ({
          workoutExercises:
            typeof exercises === "function"
              ? exercises(state.workoutExercises)
              : exercises,
        }));
      },

      // Set actions
      addSetToExercise: (exerciseId) => {
        set((state) => ({
          workoutExercises: state.workoutExercises.map((ex) =>
            ex.id === exerciseId
              ? {
                  ...ex,
                  sets: [
                    ...ex.sets,
                    {
                      id: generateId(),
                      reps: "",
                      weight: "",
                      weightUnit: get().weightUnit,
                      isCompleted: false,
                    },
                  ],
                }
              : ex,
          ),
        }));
      },

      removeSetFromExercise: (exerciseId, setId) => {
        set((state) => ({
          workoutExercises: state.workoutExercises.map((ex) =>
            ex.id === exerciseId
              ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId) }
              : ex,
          ),
        }));
      },

      updateSet: (exerciseId, setId, updates) => {
        set((state) => ({
          workoutExercises: state.workoutExercises.map((ex) =>
            ex.id === exerciseId
              ? {
                  ...ex,
                  sets: ex.sets.map((s) =>
                    s.id === setId ? { ...s, ...updates } : s,
                  ),
                }
              : ex,
          ),
        }));
      },

      toggleSetCompletion: (exerciseId, setId) => {
        set((state) => ({
          workoutExercises: state.workoutExercises.map((ex) =>
            ex.id === exerciseId
              ? {
                  ...ex,
                  sets: ex.sets.map((s) =>
                    s.id === setId ? { ...s, isCompleted: !s.isCompleted } : s,
                  ),
                }
              : ex,
          ),
        }));
      },

      // Settings
      setWeightUnit: (unit) => {
        set({ weightUnit: unit });
      },

      resetWorkout: () => {
        set({
          workoutExercises: [],
          workoutPhase: "planning",
          elapsedSeconds: 0,
          startTime: null,
        });
      },
    }),
    {
      name: "workout-store",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
