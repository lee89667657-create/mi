import type { PostureType } from "@/types/database";

export type ExerciseType = "stretching" | "strengthening";
export type TargetArea =
  | "neck"
  | "shoulder"
  | "upper_back"
  | "lower_back"
  | "hip"
  | "core"
  | "leg";
export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface Exercise {
  id: string;
  name: string;
  nameKo: string;
  type: ExerciseType;
  targetAreas: TargetArea[];
  targetPostures: PostureType[];
  description: string;
  instructions: string[];
  duration: string;
  sets?: number;
  reps?: number;
  difficulty: Difficulty;
  imageUrl?: string;
  videoUrl?: string;
}

export const exercises: Exercise[] = [
  // Neck Exercises
  {
    id: "chin-tuck",
    name: "Chin Tuck",
    nameKo: "턱 당기기",
    type: "strengthening",
    targetAreas: ["neck"],
    targetPostures: ["forward_head"],
    description:
      "목 앞쪽 근육을 강화하고 거북목을 교정하는 운동입니다.",
    instructions: [
      "편안하게 서거나 앉은 자세에서 시작합니다.",
      "고개를 숙이지 않고 턱을 목 쪽으로 당깁니다.",
      "이중 턱이 되는 느낌으로 5초간 유지합니다.",
      "천천히 원래 자세로 돌아옵니다.",
    ],
    duration: "10회 × 3세트",
    sets: 3,
    reps: 10,
    difficulty: "beginner",
  },
  {
    id: "neck-stretch",
    name: "Neck Side Stretch",
    nameKo: "목 옆 스트레칭",
    type: "stretching",
    targetAreas: ["neck", "shoulder"],
    targetPostures: ["forward_head", "rounded_shoulder"],
    description: "목 옆 근육을 이완시켜 긴장을 풀어주는 스트레칭입니다.",
    instructions: [
      "바른 자세로 앉거나 서서 시작합니다.",
      "오른손으로 머리 왼쪽을 잡고 오른쪽으로 부드럽게 당깁니다.",
      "왼쪽 목에 스트레칭이 느껴지면 20-30초 유지합니다.",
      "반대쪽도 동일하게 반복합니다.",
    ],
    duration: "30초 × 양쪽 3회",
    difficulty: "beginner",
  },

  // Shoulder Exercises
  {
    id: "doorway-stretch",
    name: "Doorway Stretch",
    nameKo: "문틀 가슴 스트레칭",
    type: "stretching",
    targetAreas: ["shoulder", "upper_back"],
    targetPostures: ["rounded_shoulder", "kyphosis"],
    description: "가슴 근육을 열어주고 둥근 어깨를 교정하는 스트레칭입니다.",
    instructions: [
      "문틀에 양팔을 90도로 올려 대고 서세요.",
      "한 발을 앞으로 내딛으며 몸을 앞으로 기울입니다.",
      "가슴과 어깨 앞쪽에 스트레칭이 느껴지면 30초 유지합니다.",
      "천천히 원래 자세로 돌아옵니다.",
    ],
    duration: "30초 × 3회",
    difficulty: "beginner",
  },
  {
    id: "wall-angels",
    name: "Wall Angels",
    nameKo: "벽 천사",
    type: "strengthening",
    targetAreas: ["shoulder", "upper_back"],
    targetPostures: ["rounded_shoulder", "kyphosis"],
    description: "어깨 가동성을 높이고 상체 자세를 개선하는 운동입니다.",
    instructions: [
      "등, 허리, 머리를 벽에 붙이고 서세요.",
      "팔꿈치를 90도로 구부려 벽에 붙입니다.",
      "팔꿈치를 벽에서 떼지 않고 팔을 위아래로 움직입니다.",
      "천천히 10회 반복합니다.",
    ],
    duration: "10회 × 3세트",
    sets: 3,
    reps: 10,
    difficulty: "intermediate",
  },
  {
    id: "shoulder-blade-squeeze",
    name: "Shoulder Blade Squeeze",
    nameKo: "견갑골 조이기",
    type: "strengthening",
    targetAreas: ["upper_back", "shoulder"],
    targetPostures: ["rounded_shoulder", "forward_head"],
    description: "등 근육을 강화하여 어깨를 뒤로 당겨주는 운동입니다.",
    instructions: [
      "바르게 앉거나 서서 시작합니다.",
      "양 견갑골을 서로 붙인다는 느낌으로 조입니다.",
      "5초간 유지하고 천천히 이완합니다.",
      "10-15회 반복합니다.",
    ],
    duration: "15회 × 3세트",
    sets: 3,
    reps: 15,
    difficulty: "beginner",
  },

  // Back Exercises
  {
    id: "cat-cow",
    name: "Cat-Cow Stretch",
    nameKo: "고양이-소 스트레칭",
    type: "stretching",
    targetAreas: ["upper_back", "lower_back"],
    targetPostures: ["kyphosis", "lordosis", "scoliosis"],
    description: "척추 유연성을 높이고 등 전체를 풀어주는 스트레칭입니다.",
    instructions: [
      "네발 기기 자세로 시작합니다.",
      "숨을 내쉬며 등을 둥글게 말아올립니다 (고양이).",
      "숨을 들이쉬며 배를 내밀고 등을 오목하게 합니다 (소).",
      "천천히 번갈아가며 10회 반복합니다.",
    ],
    duration: "10회 × 3세트",
    sets: 3,
    reps: 10,
    difficulty: "beginner",
  },
  {
    id: "child-pose",
    name: "Child's Pose",
    nameKo: "아이 자세",
    type: "stretching",
    targetAreas: ["lower_back", "hip"],
    targetPostures: ["lordosis", "anterior_pelvic_tilt"],
    description: "허리와 엉덩이를 이완시키는 편안한 스트레칭입니다.",
    instructions: [
      "무릎을 꿇고 앉아 엉덩이를 발꿈치에 붙입니다.",
      "상체를 앞으로 숙여 팔을 앞으로 뻗습니다.",
      "이마가 바닥에 닿도록 하고 30초간 유지합니다.",
      "깊게 호흡하며 허리가 늘어나는 것을 느껴보세요.",
    ],
    duration: "30초 × 3회",
    difficulty: "beginner",
  },
  {
    id: "bird-dog",
    name: "Bird Dog",
    nameKo: "버드독",
    type: "strengthening",
    targetAreas: ["core", "lower_back"],
    targetPostures: ["scoliosis", "lordosis", "anterior_pelvic_tilt"],
    description: "코어와 등 근육을 균형있게 강화하는 운동입니다.",
    instructions: [
      "네발 기기 자세에서 시작합니다.",
      "오른팔과 왼쪽 다리를 동시에 들어올립니다.",
      "몸이 일자가 되도록 5초간 유지합니다.",
      "반대쪽도 동일하게 반복합니다.",
    ],
    duration: "10회 × 양쪽 3세트",
    sets: 3,
    reps: 10,
    difficulty: "intermediate",
  },

  // Hip Exercises
  {
    id: "hip-flexor-stretch",
    name: "Hip Flexor Stretch",
    nameKo: "고관절 굴근 스트레칭",
    type: "stretching",
    targetAreas: ["hip", "lower_back"],
    targetPostures: ["anterior_pelvic_tilt", "lordosis"],
    description: "앞쪽 고관절 근육을 늘려 골반 전방 경사를 개선합니다.",
    instructions: [
      "한 쪽 무릎을 바닥에 대고 런지 자세를 취합니다.",
      "앞쪽 무릎은 90도를 유지합니다.",
      "골반을 앞으로 밀면서 뒤쪽 고관절의 스트레칭을 느낍니다.",
      "30초 유지 후 반대쪽도 반복합니다.",
    ],
    duration: "30초 × 양쪽 3회",
    difficulty: "beginner",
  },
  {
    id: "glute-bridge",
    name: "Glute Bridge",
    nameKo: "글루트 브릿지",
    type: "strengthening",
    targetAreas: ["hip", "core", "lower_back"],
    targetPostures: ["anterior_pelvic_tilt", "posterior_pelvic_tilt", "lordosis"],
    description: "엉덩이와 코어를 강화하여 골반 정렬을 개선합니다.",
    instructions: [
      "등을 대고 누워 무릎을 구부립니다.",
      "발은 엉덩이 너비로 벌리고 바닥에 붙입니다.",
      "엉덩이를 들어올려 어깨-엉덩이-무릎이 일직선이 되게 합니다.",
      "3초 유지 후 천천히 내려옵니다.",
    ],
    duration: "15회 × 3세트",
    sets: 3,
    reps: 15,
    difficulty: "beginner",
  },
  {
    id: "clamshell",
    name: "Clamshell",
    nameKo: "클램쉘",
    type: "strengthening",
    targetAreas: ["hip"],
    targetPostures: ["knee_valgus", "anterior_pelvic_tilt"],
    description: "엉덩이 옆 근육을 강화하여 무릎 정렬을 개선합니다.",
    instructions: [
      "옆으로 누워 무릎을 구부리고 발을 모읍니다.",
      "발을 붙인 채 위쪽 무릎을 들어올립니다.",
      "조개가 열리듯이 엉덩이 근육을 사용해 들어올립니다.",
      "천천히 내리고 반복합니다.",
    ],
    duration: "15회 × 양쪽 3세트",
    sets: 3,
    reps: 15,
    difficulty: "beginner",
  },

  // Core Exercises
  {
    id: "dead-bug",
    name: "Dead Bug",
    nameKo: "데드버그",
    type: "strengthening",
    targetAreas: ["core", "lower_back"],
    targetPostures: ["anterior_pelvic_tilt", "lordosis", "scoliosis"],
    description: "코어를 안정시키며 허리 보호력을 높이는 운동입니다.",
    instructions: [
      "등을 대고 누워 팔을 천장으로 뻗습니다.",
      "무릎을 90도로 구부려 들어올립니다.",
      "오른팔과 왼쪽 다리를 동시에 바닥으로 내립니다.",
      "허리가 뜨지 않도록 주의하며 번갈아 반복합니다.",
    ],
    duration: "10회 × 양쪽 3세트",
    sets: 3,
    reps: 10,
    difficulty: "intermediate",
  },
  {
    id: "plank",
    name: "Plank",
    nameKo: "플랭크",
    type: "strengthening",
    targetAreas: ["core", "shoulder"],
    targetPostures: ["lordosis", "sway_back", "anterior_pelvic_tilt"],
    description: "전신 코어를 강화하고 자세 유지력을 높이는 운동입니다.",
    instructions: [
      "팔꿈치를 바닥에 대고 엎드린 자세를 취합니다.",
      "몸이 일직선이 되도록 엉덩이를 들어올립니다.",
      "복부에 힘을 주고 허리가 처지지 않도록 유지합니다.",
      "30초부터 시작해 점점 시간을 늘려갑니다.",
    ],
    duration: "30초 × 3세트",
    sets: 3,
    difficulty: "intermediate",
  },
  {
    id: "side-plank",
    name: "Side Plank",
    nameKo: "사이드 플랭크",
    type: "strengthening",
    targetAreas: ["core", "hip"],
    targetPostures: ["scoliosis", "anterior_pelvic_tilt"],
    description: "옆 코어 근육을 강화하여 척추 측만을 개선합니다.",
    instructions: [
      "옆으로 누워 팔꿈치로 상체를 지지합니다.",
      "엉덩이를 들어올려 몸이 일직선이 되게 합니다.",
      "위쪽 손은 허리에 대거나 천장으로 뻗습니다.",
      "20-30초 유지 후 반대쪽도 반복합니다.",
    ],
    duration: "30초 × 양쪽 3세트",
    sets: 3,
    difficulty: "intermediate",
  },

  // Leg Exercises
  {
    id: "wall-sit",
    name: "Wall Sit",
    nameKo: "월 싯",
    type: "strengthening",
    targetAreas: ["leg", "core"],
    targetPostures: ["knee_valgus", "anterior_pelvic_tilt"],
    description: "하체 근력을 강화하고 무릎 정렬을 개선하는 운동입니다.",
    instructions: [
      "등을 벽에 붙이고 서세요.",
      "무릎이 90도가 될 때까지 미끄러지듯 앉습니다.",
      "무릎이 발끝을 넘어가지 않도록 주의합니다.",
      "30초간 유지합니다.",
    ],
    duration: "30초 × 3세트",
    sets: 3,
    difficulty: "beginner",
  },
  {
    id: "calf-stretch",
    name: "Calf Stretch",
    nameKo: "종아리 스트레칭",
    type: "stretching",
    targetAreas: ["leg"],
    targetPostures: ["knee_valgus", "posterior_pelvic_tilt"],
    description: "종아리 근육을 이완시켜 발목 유연성을 높입니다.",
    instructions: [
      "벽을 향해 서서 한 발을 뒤로 뻗습니다.",
      "뒤쪽 다리는 곧게 펴고 발꿈치를 바닥에 붙입니다.",
      "앞쪽 무릎을 구부리며 종아리 스트레칭을 느낍니다.",
      "30초 유지 후 반대쪽도 반복합니다.",
    ],
    duration: "30초 × 양쪽 3회",
    difficulty: "beginner",
  },
  {
    id: "single-leg-balance",
    name: "Single Leg Balance",
    nameKo: "한 발 균형 잡기",
    type: "strengthening",
    targetAreas: ["leg", "core"],
    targetPostures: ["knee_valgus", "scoliosis"],
    description: "균형감각과 하체 안정성을 향상시키는 운동입니다.",
    instructions: [
      "바르게 서서 한쪽 발을 들어올립니다.",
      "골반이 기울지 않도록 유지합니다.",
      "30초간 균형을 잡습니다.",
      "반대쪽도 동일하게 반복합니다.",
    ],
    duration: "30초 × 양쪽 3회",
    difficulty: "beginner",
  },

  // Additional Exercises
  {
    id: "thoracic-extension",
    name: "Thoracic Extension",
    nameKo: "흉추 신전 운동",
    type: "stretching",
    targetAreas: ["upper_back"],
    targetPostures: ["kyphosis", "rounded_shoulder"],
    description: "굽은 등을 펴주는 흉추 가동성 운동입니다.",
    instructions: [
      "폼롤러 위에 등 중간 부분을 대고 누웁니다.",
      "손을 머리 뒤에 대고 무릎을 구부립니다.",
      "천천히 등을 뒤로 젖혀 흉추를 신전합니다.",
      "5초간 유지하고 10회 반복합니다.",
    ],
    duration: "10회 × 3세트",
    sets: 3,
    reps: 10,
    difficulty: "intermediate",
  },
  {
    id: "piriformis-stretch",
    name: "Piriformis Stretch",
    nameKo: "이상근 스트레칭",
    type: "stretching",
    targetAreas: ["hip", "lower_back"],
    targetPostures: ["scoliosis", "anterior_pelvic_tilt"],
    description: "엉덩이 깊숙한 근육을 이완시켜 골반 균형을 잡습니다.",
    instructions: [
      "등을 대고 누워 양 무릎을 구부립니다.",
      "오른쪽 발목을 왼쪽 무릎 위에 올립니다.",
      "왼쪽 허벅지를 잡아 가슴 쪽으로 당깁니다.",
      "30초 유지 후 반대쪽도 반복합니다.",
    ],
    duration: "30초 × 양쪽 3회",
    difficulty: "beginner",
  },
  {
    id: "prone-y-raise",
    name: "Prone Y Raise",
    nameKo: "엎드려 Y자 들기",
    type: "strengthening",
    targetAreas: ["upper_back", "shoulder"],
    targetPostures: ["rounded_shoulder", "kyphosis", "forward_head"],
    description: "등 상부 근육을 강화하여 자세를 개선합니다.",
    instructions: [
      "바닥에 엎드려 누워 팔을 Y자 형태로 뻗습니다.",
      "엄지손가락이 천장을 향하게 합니다.",
      "팔을 최대한 들어올리고 3초 유지합니다.",
      "천천히 내리고 반복합니다.",
    ],
    duration: "10회 × 3세트",
    sets: 3,
    reps: 10,
    difficulty: "intermediate",
  },
  {
    id: "pelvic-tilt",
    name: "Pelvic Tilt",
    nameKo: "골반 기울이기",
    type: "strengthening",
    targetAreas: ["core", "lower_back"],
    targetPostures: [
      "anterior_pelvic_tilt",
      "posterior_pelvic_tilt",
      "lordosis",
    ],
    description: "골반 조절 능력을 향상시키는 기초 운동입니다.",
    instructions: [
      "등을 대고 누워 무릎을 구부립니다.",
      "허리를 바닥에 붙이며 골반을 후방으로 기울입니다.",
      "5초 유지 후 이완합니다.",
      "10-15회 반복합니다.",
    ],
    duration: "15회 × 3세트",
    sets: 3,
    reps: 15,
    difficulty: "beginner",
  },
  {
    id: "quadruped-rock-back",
    name: "Quadruped Rock Back",
    nameKo: "네발 기기 락백",
    type: "stretching",
    targetAreas: ["hip", "lower_back"],
    targetPostures: ["anterior_pelvic_tilt", "lordosis"],
    description: "엉덩이와 허리 유연성을 높이는 동적 스트레칭입니다.",
    instructions: [
      "네발 기기 자세에서 시작합니다.",
      "엉덩이를 발꿈치 쪽으로 천천히 밀어냅니다.",
      "허리의 자연스러운 곡선을 유지합니다.",
      "시작 자세로 돌아오고 10회 반복합니다.",
    ],
    duration: "10회 × 3세트",
    sets: 3,
    reps: 10,
    difficulty: "beginner",
  },
];

export function getExerciseById(id: string): Exercise | undefined {
  return exercises.find((e) => e.id === id);
}

export function getExercisesByType(type: ExerciseType): Exercise[] {
  return exercises.filter((e) => e.type === type);
}

export function getExercisesByTargetPosture(postureType: PostureType): Exercise[] {
  return exercises.filter((e) => e.targetPostures.includes(postureType));
}
