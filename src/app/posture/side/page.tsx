"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AutoCapture } from "@/components/capture/auto-capture";
import { PoseGuideOverlay } from "@/components/posture/pose-guide-overlay";
import { NavMenu } from "@/components/layout/nav-menu";
import type { Landmark } from "@/lib/mediapipe/types";

export default function SideCapturePage() {
  const router = useRouter();
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  useEffect(() => {
    // Check if front capture exists
    const captureData = JSON.parse(
      localStorage.getItem("posture_capture") || "{}"
    );
    if (captureData.front) {
      setCompletedSteps(["front"]);
    }
  }, []);

  const handleCapture = (imageData: string, landmarks: Landmark[]) => {
    const captureData = JSON.parse(
      localStorage.getItem("posture_capture") || "{}"
    );
    captureData.side = imageData;
    captureData.sideLandmarks = landmarks;
    captureData.sideTimestamp = new Date().toISOString();
    localStorage.setItem("posture_capture", JSON.stringify(captureData));

    // Navigate to next step after short delay
    setTimeout(() => {
      router.push("/posture/back");
    }, 500);
  };

  return (
    <div className="container py-8 px-4">
      <NavMenu completedSteps={completedSteps} />

      <div className="mt-8">
        <AutoCapture
          type="side"
          guideOverlay={<PoseGuideOverlay type="side" />}
          onCapture={handleCapture}
        />
      </div>
    </div>
  );
}
