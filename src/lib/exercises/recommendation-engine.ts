import type { PostureType } from "@/types/database";
import { exercises, Exercise, ExerciseType } from "./exercise-database";

export interface RecommendationResult {
  stretching: Exercise[];
  strengthening: Exercise[];
  priorityExercises: Exercise[];
  postureTypes: PostureType[];
}

export function getRecommendedExercises(
  postureTypes: PostureType[]
): RecommendationResult {
  // Filter out 'normal' from posture types for recommendations
  const issueTypes = postureTypes.filter((t): t is Exclude<PostureType, "normal"> => t !== "normal");

  if (issueTypes.length === 0) {
    // If no issues, return maintenance exercises
    return getMaintenanceExercises();
  }

  // Score exercises based on how many posture issues they address
  const exerciseScores = new Map<string, { exercise: Exercise; score: number }>();

  exercises.forEach((exercise) => {
    let score = 0;

    issueTypes.forEach((postureType) => {
      if (exercise.targetPostures.includes(postureType)) {
        score += 2; // Direct match
      }
    });

    if (score > 0) {
      // Bonus for exercises that address multiple issues
      if (exercise.targetPostures.filter((t) => (issueTypes as PostureType[]).includes(t)).length > 1) {
        score += 1;
      }

      // Beginner exercises get slight bonus for accessibility
      if (exercise.difficulty === "beginner") {
        score += 0.5;
      }

      exerciseScores.set(exercise.id, { exercise, score });
    }
  });

  // Sort by score and separate by type
  const scoredExercises = Array.from(exerciseScores.values())
    .sort((a, b) => b.score - a.score)
    .map((item) => item.exercise);

  const stretchingExercises = scoredExercises.filter(
    (e) => e.type === "stretching"
  );
  const strengtheningExercises = scoredExercises.filter(
    (e) => e.type === "strengthening"
  );

  // Select top exercises: 3 stretching + 2 strengthening
  const selectedStretching = stretchingExercises.slice(0, 3);
  const selectedStrengthening = strengtheningExercises.slice(0, 2);

  // Priority exercises are the top 3 overall
  const priorityExercises = scoredExercises.slice(0, 3);

  return {
    stretching: selectedStretching,
    strengthening: selectedStrengthening,
    priorityExercises,
    postureTypes: issueTypes,
  };
}

function getMaintenanceExercises(): RecommendationResult {
  // Return general maintenance exercises for users with good posture
  const maintenanceStretching = [
    exercises.find((e) => e.id === "cat-cow"),
    exercises.find((e) => e.id === "neck-stretch"),
    exercises.find((e) => e.id === "hip-flexor-stretch"),
  ].filter(Boolean) as Exercise[];

  const maintenanceStrengthening = [
    exercises.find((e) => e.id === "plank"),
    exercises.find((e) => e.id === "glute-bridge"),
  ].filter(Boolean) as Exercise[];

  return {
    stretching: maintenanceStretching,
    strengthening: maintenanceStrengthening,
    priorityExercises: [...maintenanceStrengthening, maintenanceStretching[0]].filter(
      Boolean
    ) as Exercise[],
    postureTypes: ["normal"],
  };
}

export function getExerciseRoutine(
  recommendation: RecommendationResult
): Exercise[] {
  // Create a balanced routine alternating between stretching and strengthening
  const routine: Exercise[] = [];

  // Start with warm-up stretches
  routine.push(...recommendation.stretching.slice(0, 2));

  // Add strengthening
  routine.push(...recommendation.strengthening);

  // End with remaining stretches for cool-down
  if (recommendation.stretching.length > 2) {
    routine.push(...recommendation.stretching.slice(2));
  }

  return routine;
}

export function calculateRoutineDuration(exercises: Exercise[]): number {
  // Estimate total duration in minutes
  let totalMinutes = 0;

  exercises.forEach((exercise) => {
    if (exercise.sets && exercise.reps) {
      // Estimate ~3 seconds per rep + 30 seconds rest between sets
      totalMinutes += (exercise.sets * exercise.reps * 3 + exercise.sets * 30) / 60;
    } else {
      // For time-based exercises, parse duration string
      const match = exercise.duration.match(/(\d+)초/);
      if (match) {
        const seconds = parseInt(match[1]);
        const sets = exercise.duration.includes("3") ? 3 : 1;
        const sides = exercise.duration.includes("양쪽") ? 2 : 1;
        totalMinutes += (seconds * sets * sides + sets * 15) / 60;
      }
    }
  });

  return Math.ceil(totalMinutes);
}
