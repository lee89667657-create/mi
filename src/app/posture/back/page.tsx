"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AutoCapture } from "@/components/capture/auto-capture";
import { PoseGuideOverlay } from "@/components/posture/pose-guide-overlay";
import { NavMenu } from "@/components/layout/nav-menu";
import type { Landmark } from "@/lib/mediapipe/types";

export default function BackCapturePage() {
  const router = useRouter();
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  useEffect(() => {
    const captureData = JSON.parse(
      localStorage.getItem("posture_capture") || "{}"
    );
    const completed: string[] = [];
    if (captureData.front) completed.push("front");
    if (captureData.side) completed.push("side");
    setCompletedSteps(completed);
  }, []);

  const handleCapture = (imageData: string, landmarks: Landmark[]) => {
    const captureData = JSON.parse(
      localStorage.getItem("posture_capture") || "{}"
    );
    captureData.back = imageData;
    captureData.backLandmarks = landmarks;
    captureData.backTimestamp = new Date().toISOString();
    localStorage.setItem("posture_capture", JSON.stringify(captureData));

    // Navigate to report page after short delay
    setTimeout(() => {
      router.push("/posture/report");
    }, 500);
  };

  return (
    <div className="container py-8 px-4">
      <NavMenu completedSteps={completedSteps} />

      <div className="mt-8">
        <AutoCapture
          type="back"
          guideOverlay={<PoseGuideOverlay type="back" />}
          onCapture={handleCapture}
        />
      </div>
    </div>
  );
}
