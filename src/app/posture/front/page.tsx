"use client";

import { useRouter } from "next/navigation";
import { AutoCapture } from "@/components/capture/auto-capture";
import { PoseGuideOverlay } from "@/components/posture/pose-guide-overlay";
import { NavMenu } from "@/components/layout/nav-menu";
import type { Landmark } from "@/lib/mediapipe/types";

export default function FrontCapturePage() {
  const router = useRouter();

  const handleCapture = (imageData: string, landmarks: Landmark[]) => {
    // Store captured image and landmarks in localStorage
    const captureData = JSON.parse(
      localStorage.getItem("posture_capture") || "{}"
    );
    captureData.front = imageData;
    captureData.frontLandmarks = landmarks;
    captureData.frontTimestamp = new Date().toISOString();
    localStorage.setItem("posture_capture", JSON.stringify(captureData));

    // Navigate to next step after short delay
    setTimeout(() => {
      router.push("/posture/side");
    }, 500);
  };

  return (
    <div className="container py-8 px-4">
      <NavMenu completedSteps={[]} />

      <div className="mt-8">
        <AutoCapture
          type="front"
          guideOverlay={<PoseGuideOverlay type="front" />}
          onCapture={handleCapture}
        />
      </div>
    </div>
  );
}
