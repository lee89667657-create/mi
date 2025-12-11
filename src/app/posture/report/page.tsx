"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NavMenu } from "@/components/layout/nav-menu";
import { SkeletonCanvas } from "@/components/analysis/skeleton-canvas";
import { ResultCard } from "@/components/analysis/result-card";
import { ScoreGauge } from "@/components/analysis/score-gauge";
import { analyzeAllPostures } from "@/lib/analysis-static";
import type { Landmark } from "@/lib/mediapipe/types";
import type { StaticAnalysisData, PostureType } from "@/types/database";
import { ArrowRight, RefreshCw, Loader2 } from "lucide-react";

interface CaptureData {
  front?: string;
  side?: string;
  back?: string;
  frontLandmarks?: Landmark[];
  sideLandmarks?: Landmark[];
  backLandmarks?: Landmark[];
}

const postureTypeLabels: Record<PostureType, string> = {
  normal: "정상 자세",
  forward_head: "거북목",
  rounded_shoulder: "둥근 어깨",
  anterior_pelvic_tilt: "골반 전방 경사",
  posterior_pelvic_tilt: "골반 후방 경사",
  sway_back: "스웨이백",
  flat_back: "일자 허리",
  kyphosis: "등 굽음 (흉추 후만)",
  lordosis: "요추 전만",
  scoliosis: "척추 측만",
  knee_valgus: "무릎 외반 (X다리)",
};

export default function PostureReportPage() {
  const router = useRouter();

  const [captureData, setCaptureData] = useState<CaptureData>({});
  const [analysisData, setAnalysisData] = useState<StaticAnalysisData | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const analyzePostures = async () => {
      try {
        setIsAnalyzing(true);
        setError(null);

        // Load capture data from localStorage
        const stored = localStorage.getItem("posture_capture");
        if (!stored) {
          setError("촬영된 이미지가 없습니다. 처음부터 다시 시작해주세요.");
          return;
        }

        const data: CaptureData = JSON.parse(stored);
        setCaptureData(data);

        // Check if we have landmarks
        if (!data.frontLandmarks && !data.sideLandmarks && !data.backLandmarks) {
          setError("자세 데이터가 없습니다. 다시 촬영해주세요.");
          return;
        }

        // Run analysis using stored landmarks
        const analysis = analyzeAllPostures({
          frontLandmarks: data.frontLandmarks,
          sideLandmarks: data.sideLandmarks,
          backLandmarks: data.backLandmarks,
        });

        setAnalysisData(analysis);

        // Store analysis results
        localStorage.setItem("posture_analysis", JSON.stringify(analysis));
      } catch (err) {
        console.error("Analysis error:", err);
        setError("분석 중 오류가 발생했습니다. 다시 시도해주세요.");
      } finally {
        setIsAnalyzing(false);
      }
    };

    analyzePostures();
  }, []);

  const handleRetry = () => {
    localStorage.removeItem("posture_capture");
    localStorage.removeItem("posture_analysis");
    router.push("/posture/front");
  };

  if (isAnalyzing) {
    return (
      <div className="container py-8 px-4">
        <NavMenu completedSteps={["front", "side", "back"]} />
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-rehab-primary" />
          <p className="text-lg font-medium">자세를 분석하고 있습니다...</p>
          <p className="text-sm text-muted-foreground">
            AI가 정밀하게 자세를 분석하고 있어요
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-8 px-4">
        <NavMenu completedSteps={[]} />
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <p className="text-lg text-destructive">{error}</p>
          <Button onClick={handleRetry}>다시 시작하기</Button>
        </div>
      </div>
    );
  }

  if (!analysisData) {
    return null;
  }

  return (
    <div className="container py-8 px-4">
      <NavMenu completedSteps={["front", "side", "back", "report"]} />

      <div className="mt-8 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">자세 분석 리포트</h1>

        {/* Overall Score */}
        <Card className="mb-8">
          <CardContent className="py-8">
            <div className="flex flex-col md:flex-row items-center justify-around gap-8">
              <ScoreGauge score={analysisData.overallScore} />

              <div className="flex flex-col gap-4">
                <h3 className="text-lg font-semibold">감지된 자세 유형</h3>
                <div className="flex flex-wrap gap-2">
                  {analysisData.postureTypes.map((type) => (
                    <span
                      key={type}
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        type === "normal"
                          ? "bg-rehab-success/20 text-rehab-success"
                          : "bg-rehab-warning/20 text-rehab-warning"
                      }`}
                    >
                      {postureTypeLabels[type]}
                    </span>
                  ))}
                </div>

                <p className="text-sm text-muted-foreground mt-2">
                  {analysisData.overallScore >= 80
                    ? "전반적으로 좋은 자세를 유지하고 있습니다."
                    : analysisData.overallScore >= 60
                    ? "일부 개선이 필요한 부분이 있습니다."
                    : "적극적인 자세 교정이 권장됩니다."}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Analysis Tabs */}
        <Tabs defaultValue="front" className="mb-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="front">정면 분석</TabsTrigger>
            <TabsTrigger value="side">측면 분석</TabsTrigger>
            <TabsTrigger value="back">후면 분석</TabsTrigger>
          </TabsList>

          <TabsContent value="front" className="mt-4">
            <div className="grid md:grid-cols-2 gap-6">
              {captureData.front && captureData.frontLandmarks && (
                <div className="flex justify-center">
                  <SkeletonCanvas
                    imageUrl={captureData.front}
                    landmarks={captureData.frontLandmarks}
                    analysisResults={analysisData.front}
                  />
                </div>
              )}
              <ResultCard results={analysisData.front} title="정면 분석 결과" />
            </div>
          </TabsContent>

          <TabsContent value="side" className="mt-4">
            <div className="grid md:grid-cols-2 gap-6">
              {captureData.side && captureData.sideLandmarks && (
                <div className="flex justify-center">
                  <SkeletonCanvas
                    imageUrl={captureData.side}
                    landmarks={captureData.sideLandmarks}
                    analysisResults={analysisData.side}
                  />
                </div>
              )}
              <ResultCard results={analysisData.side} title="측면 분석 결과" />
            </div>
          </TabsContent>

          <TabsContent value="back" className="mt-4">
            <div className="grid md:grid-cols-2 gap-6">
              {captureData.back && captureData.backLandmarks && (
                <div className="flex justify-center">
                  <SkeletonCanvas
                    imageUrl={captureData.back}
                    landmarks={captureData.backLandmarks}
                    analysisResults={analysisData.back}
                  />
                </div>
              )}
              <ResultCard results={analysisData.back} title="후면 분석 결과" />
            </div>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button variant="outline" onClick={handleRetry} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            다시 분석하기
          </Button>
          <Button asChild className="gap-2">
            <Link href="/recommend">
              맞춤 운동 추천받기
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
