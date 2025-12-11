"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { StaticAnalysisData, PostureType } from "@/types/database";
import { Calendar, Activity, ArrowRight, FileText } from "lucide-react";

interface HistoryItem {
  id: string;
  date: string;
  overallScore: number;
  postureTypes: PostureType[];
}

const postureTypeLabels: Record<PostureType, string> = {
  normal: "정상",
  forward_head: "거북목",
  rounded_shoulder: "둥근 어깨",
  anterior_pelvic_tilt: "골반 전방 경사",
  posterior_pelvic_tilt: "골반 후방 경사",
  sway_back: "스웨이백",
  flat_back: "일자 허리",
  kyphosis: "등 굽음",
  lordosis: "요추 전만",
  scoliosis: "척추 측만",
  knee_valgus: "무릎 외반",
};

export default function ResultPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [latestAnalysis, setLatestAnalysis] = useState<StaticAnalysisData | null>(
    null
  );

  useEffect(() => {
    // Load latest analysis from localStorage
    const stored = localStorage.getItem("posture_analysis");
    if (stored) {
      try {
        const data: StaticAnalysisData = JSON.parse(stored);
        setLatestAnalysis(data);

        // Create history entry
        const historyItem: HistoryItem = {
          id: Date.now().toString(),
          date: data.timestamp,
          overallScore: data.overallScore,
          postureTypes: data.postureTypes,
        };

        // Load existing history
        const existingHistory = JSON.parse(
          localStorage.getItem("posture_history") || "[]"
        );

        // Add new entry if not duplicate
        const isDuplicate = existingHistory.some(
          (item: HistoryItem) => item.date === historyItem.date
        );

        if (!isDuplicate) {
          const updatedHistory = [historyItem, ...existingHistory].slice(0, 10);
          localStorage.setItem("posture_history", JSON.stringify(updatedHistory));
          setHistory(updatedHistory);
        } else {
          setHistory(existingHistory);
        }
      } catch (e) {
        console.error("Failed to parse analysis data:", e);
      }
    } else {
      // Load history without latest
      const existingHistory = JSON.parse(
        localStorage.getItem("posture_history") || "[]"
      );
      setHistory(existingHistory);
    }
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-rehab-success";
    if (score >= 60) return "text-rehab-warning";
    return "text-rehab-danger";
  };

  const getScoreGrade = (score: number) => {
    if (score >= 90) return "매우 좋음";
    if (score >= 80) return "좋음";
    if (score >= 70) return "보통";
    if (score >= 60) return "주의";
    return "개선 필요";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="container py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-2">내 기록</h1>
        <p className="text-muted-foreground mb-6">
          자세 분석 기록을 확인하고 변화를 추적하세요.
        </p>

        {/* Latest Analysis Summary */}
        {latestAnalysis && (
          <Card className="mb-8 border-rehab-primary/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  최근 분석 결과
                </CardTitle>
                <Badge variant="secondary">
                  {formatDate(latestAnalysis.timestamp)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-center">
                  <div
                    className={`text-5xl font-bold ${getScoreColor(
                      latestAnalysis.overallScore
                    )}`}
                  >
                    {latestAnalysis.overallScore}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">종합 점수</p>
                  <p
                    className={`font-medium ${getScoreColor(
                      latestAnalysis.overallScore
                    )}`}
                  >
                    {getScoreGrade(latestAnalysis.overallScore)}
                  </p>
                </div>

                <div className="flex-1">
                  <h4 className="font-medium mb-2">감지된 자세 유형</h4>
                  <div className="flex flex-wrap gap-2">
                    {latestAnalysis.postureTypes.map((type) => (
                      <Badge
                        key={type}
                        variant="outline"
                        className={
                          type === "normal"
                            ? "border-rehab-success text-rehab-success"
                            : "border-rehab-warning text-rehab-warning"
                        }
                      >
                        {postureTypeLabels[type]}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button asChild variant="outline">
                    <Link href="/posture/report">상세 보기</Link>
                  </Button>
                  <Button asChild>
                    <Link href="/recommend">운동 추천</Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* History List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              분석 기록
            </CardTitle>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <div className="text-center py-12">
                <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">
                  아직 분석 기록이 없습니다.
                </p>
                <Button asChild>
                  <Link href="/posture/front">
                    자세 분석 시작하기
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-muted/50"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`text-2xl font-bold ${getScoreColor(
                          item.overallScore
                        )}`}
                      >
                        {item.overallScore}
                      </div>
                      <div>
                        <p className="font-medium">{formatDate(item.date)}</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.postureTypes.slice(0, 3).map((type) => (
                            <Badge
                              key={type}
                              variant="secondary"
                              className="text-xs"
                            >
                              {postureTypeLabels[type]}
                            </Badge>
                          ))}
                          {item.postureTypes.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{item.postureTypes.length - 3}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-sm font-medium ${getScoreColor(
                        item.overallScore
                      )}`}
                    >
                      {getScoreGrade(item.overallScore)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex justify-center mt-8">
          <Button asChild size="lg">
            <Link href="/posture/front">
              새로운 분석 시작
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
