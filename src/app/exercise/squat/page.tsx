"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useSquatAnalysis } from "@/hooks/use-squat-analysis";
import {
  Play,
  Pause,
  RotateCcw,
  Camera,
  Loader2,
  CheckCircle,
  AlertTriangle,
  Target,
} from "lucide-react";

export default function SquatAnalysisPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);

  const {
    isLoading,
    isAnalyzing,
    error: analysisError,
    result,
    startAnalysis,
    stopAnalysis,
    resetAnalysis,
  } = useSquatAnalysis();

  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
        audio: false,
      });

      setStream(mediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
        setIsCameraReady(true);
      }
    } catch (err) {
      console.error("Camera error:", err);
      setCameraError(
        "카메라에 접근할 수 없습니다. 브라우저 설정에서 카메라 권한을 허용해주세요."
      );
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setIsCameraReady(false);
  }, [stream]);

  useEffect(() => {
    startCamera();

    return () => {
      stopCamera();
      stopAnalysis();
    };
  }, []);

  const handleStartAnalysis = () => {
    if (videoRef.current) {
      resetAnalysis();
      startAnalysis(videoRef.current);
    }
  };

  const handleStopAnalysis = () => {
    stopAnalysis();
  };

  const handleReset = () => {
    stopAnalysis();
    resetAnalysis();
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-rehab-success";
    if (score >= 60) return "text-rehab-warning";
    return "text-rehab-danger";
  };

  const getPhaseLabel = (phase: string) => {
    switch (phase) {
      case "standing":
        return "서있는 자세";
      case "descending":
        return "내려가는 중";
      case "bottom":
        return "최저점";
      case "ascending":
        return "올라가는 중";
      default:
        return phase;
    }
  };

  return (
    <div className="container py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-2">실시간 스쿼트 분석</h1>
        <p className="text-muted-foreground mb-6">
          AI가 실시간으로 스쿼트 자세를 분석하고 피드백을 제공합니다.
        </p>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Video Section */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-0">
                <div className="relative aspect-video bg-black rounded-t-lg overflow-hidden">
                  {cameraError ? (
                    <div className="absolute inset-0 flex items-center justify-center p-4">
                      <Alert variant="destructive" className="max-w-md">
                        <AlertDescription>{cameraError}</AlertDescription>
                      </Alert>
                    </div>
                  ) : (
                    <>
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-contain scale-x-[-1]"
                      />

                      {/* Overlay for feedback */}
                      {isAnalyzing && result && (
                        <div className="absolute inset-0 pointer-events-none">
                          {/* Phase indicator */}
                          <div className="absolute top-4 left-4">
                            <Badge
                              className={`text-sm ${
                                result.currentState.isGoodForm
                                  ? "bg-rehab-success"
                                  : "bg-rehab-warning"
                              }`}
                            >
                              {getPhaseLabel(result.currentState.phase)}
                            </Badge>
                          </div>

                          {/* Rep counter */}
                          <div className="absolute top-4 right-4 bg-black/70 rounded-lg px-4 py-2 text-white">
                            <span className="text-3xl font-bold">
                              {result.repCount}
                            </span>
                            <span className="text-sm ml-1">회</span>
                          </div>

                          {/* Depth indicator */}
                          <div className="absolute bottom-4 left-4 right-4">
                            <div className="bg-black/70 rounded-lg p-3">
                              <div className="flex justify-between text-white text-sm mb-1">
                                <span>깊이</span>
                                <span>{result.currentState.depth}%</span>
                              </div>
                              <Progress
                                value={result.currentState.depth}
                                className="h-2"
                              />
                            </div>
                          </div>

                          {/* Real-time feedback */}
                          {result.currentState.feedback.length > 0 && (
                            <div className="absolute bottom-20 left-4 right-4">
                              {result.currentState.feedback.map((fb, i) => (
                                <div
                                  key={i}
                                  className={`mb-2 px-3 py-2 rounded-lg text-sm font-medium ${
                                    fb.includes("좋은")
                                      ? "bg-rehab-success/90 text-white"
                                      : "bg-rehab-warning/90 text-black"
                                  }`}
                                >
                                  {fb}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {!isCameraReady && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                          <Loader2 className="h-8 w-8 animate-spin text-white" />
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Controls */}
                <div className="p-4 flex gap-3 justify-center border-t">
                  {!isAnalyzing ? (
                    <Button
                      onClick={handleStartAnalysis}
                      disabled={!isCameraReady || isLoading}
                      size="lg"
                      className="gap-2"
                    >
                      {isLoading ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Play className="h-5 w-5" />
                      )}
                      분석 시작
                    </Button>
                  ) : (
                    <Button
                      onClick={handleStopAnalysis}
                      variant="destructive"
                      size="lg"
                      className="gap-2"
                    >
                      <Pause className="h-5 w-5" />
                      분석 중지
                    </Button>
                  )}

                  <Button
                    onClick={handleReset}
                    variant="outline"
                    size="lg"
                    className="gap-2"
                  >
                    <RotateCcw className="h-5 w-5" />
                    초기화
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats Section */}
          <div className="space-y-4">
            {/* Summary Stats */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  운동 통계
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl font-bold text-rehab-primary">
                    {result?.repCount || 0}
                  </div>
                  <p className="text-sm text-muted-foreground">총 횟수</p>
                </div>

                {result && result.repCount > 0 && (
                  <>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                      <div className="text-center">
                        <div
                          className={`text-2xl font-bold ${getScoreColor(
                            result.overallScore
                          )}`}
                        >
                          {result.overallScore}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          종합 점수
                        </p>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">
                          {result.averageDepth}%
                        </div>
                        <p className="text-xs text-muted-foreground">
                          평균 깊이
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Detailed Scores */}
            {result && result.repCount > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">세부 점수</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>무릎 정렬</span>
                      <span className={getScoreColor(result.kneeAlignmentScore)}>
                        {result.kneeAlignmentScore}점
                      </span>
                    </div>
                    <Progress value={result.kneeAlignmentScore} className="h-2" />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>힙 힌지</span>
                      <span className={getScoreColor(result.hipHingeScore)}>
                        {result.hipHingeScore}점
                      </span>
                    </div>
                    <Progress value={result.hipHingeScore} className="h-2" />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>발목 유연성</span>
                      <span className={getScoreColor(result.ankleFlexionScore)}>
                        {result.ankleFlexionScore}점
                      </span>
                    </div>
                    <Progress value={result.ankleFlexionScore} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Tips */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">스쿼트 팁</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex gap-2">
                    <CheckCircle className="h-4 w-4 text-rehab-success flex-shrink-0 mt-0.5" />
                    <span>발은 어깨 너비로 벌리세요</span>
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle className="h-4 w-4 text-rehab-success flex-shrink-0 mt-0.5" />
                    <span>무릎이 발끝 방향을 향하도록 하세요</span>
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle className="h-4 w-4 text-rehab-success flex-shrink-0 mt-0.5" />
                    <span>엉덩이를 뒤로 빼며 앉으세요</span>
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle className="h-4 w-4 text-rehab-success flex-shrink-0 mt-0.5" />
                    <span>허벅지가 바닥과 평행이 될 때까지 내려가세요</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
