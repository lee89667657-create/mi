import {
  FilesetResolver,
  PoseLandmarker,
  PoseLandmarkerResult,
} from "@mediapipe/tasks-vision";
import type { Landmark, PoseResult } from "./types";

let poseLandmarker: PoseLandmarker | null = null;
let isInitializing = false;

export async function initializePoseDetector(): Promise<PoseLandmarker> {
  if (poseLandmarker) {
    return poseLandmarker;
  }

  if (isInitializing) {
    // Wait for initialization to complete
    while (isInitializing) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    if (poseLandmarker) {
      return poseLandmarker;
    }
  }

  isInitializing = true;

  try {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );

    poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
        delegate: "GPU",
      },
      runningMode: "IMAGE",
      numPoses: 1,
      minPoseDetectionConfidence: 0.5,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    return poseLandmarker;
  } finally {
    isInitializing = false;
  }
}

export async function initializePoseDetectorForVideo(): Promise<PoseLandmarker> {
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
  );

  return PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
      delegate: "GPU",
    },
    runningMode: "VIDEO",
    numPoses: 1,
    minPoseDetectionConfidence: 0.5,
    minPosePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });
}

export async function detectPoseFromImage(
  imageElement: HTMLImageElement | HTMLCanvasElement
): Promise<PoseResult | null> {
  const detector = await initializePoseDetector();

  const result = detector.detect(imageElement);

  if (!result.landmarks || result.landmarks.length === 0) {
    return null;
  }

  return {
    landmarks: result.landmarks[0] as Landmark[],
    worldLandmarks: (result.worldLandmarks?.[0] || []) as Landmark[],
  };
}

export function detectPoseFromVideo(
  detector: PoseLandmarker,
  videoElement: HTMLVideoElement,
  timestamp: number
): PoseResult | null {
  const result = detector.detectForVideo(videoElement, timestamp);

  if (!result.landmarks || result.landmarks.length === 0) {
    return null;
  }

  return {
    landmarks: result.landmarks[0] as Landmark[],
    worldLandmarks: (result.worldLandmarks?.[0] || []) as Landmark[],
  };
}

export function closePoseDetector() {
  if (poseLandmarker) {
    poseLandmarker.close();
    poseLandmarker = null;
  }
}
