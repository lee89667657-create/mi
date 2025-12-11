"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  getRecommendedExercises,
  getExerciseRoutine,
  calculateRoutineDuration,
  RecommendationResult,
} from "@/lib/exercises/recommendation-engine";
import type { Exercise } from "@/lib/exercises/exercise-database";
import type { StaticAnalysisData, PostureType } from "@/types/database";
import {
  Clock,
  Dumbbell,
  StretchVertical,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Activity,
} from "lucide-react";

const postureTypeLabels: Record<PostureType, string> = {
  normal: "정상 자세",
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

const difficultyLabels = {
  beginner: "초급",
  intermediate: "중급",
  advanced: "고급",
};

const difficultyColors = {
  beginner: "bg-green-100 text-green-700",
  intermediate: "bg-yellow-100 text-yellow-700",
  advanced: "bg-red-100 text-red-700",
};

interface ExerciseCardProps {
  exercise: Exercise;
  index: number;
}

function ExerciseCard({ exercise, index }: ExerciseCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-rehab-primary text-white text-sm font-bold">
              {index + 1}
            </span>
            <div>
              <CardTitle className="text-lg">{exercise.nameKo}</CardTitle>
              <p className="text-sm text-muted-foreground">{exercise.name}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Badge
              variant="outline"
              className={difficultyColors[exercise.difficulty]}
            >
              {difficultyLabels[exercise.difficulty]}
            </Badge>
            <Badge variant="secondary">
              {exercise.type === "stretching" ? "스트레칭" : "근력강화"}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <p className="text-sm text-muted-foreground mb-3">
          {exercise.description}
        </p>

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {exercise.duration}
          </span>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full justify-between"
        >
          운동 방법 보기
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </Button>

        {isExpanded && (
          <div className="mt-4 p-4 bg-muted/50 rounded-lg">
            <h4 className="font-semibold mb-2">운동 방법</h4>
            <ol className="space-y-2 text-sm">
              {exercise.instructions.map((instruction, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-medium text-rehab-primary">{i + 1}.</span>
                  <span>{instruction}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function RecommendPage() {
  const [recommendation, setRecommendation] =
    useState<RecommendationResult | null>(null);
  const [routine, setRoutine] = useState<Exercise[]>([]);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    // Load analysis data from localStorage
    const stored = localStorage.getItem("posture_analysis");

    let postureTypes: PostureType[] = ["normal"];

    if (stored) {
      try {
        const analysisData: StaticAnalysisData = JSON.parse(stored);
        postureTypes = analysisData.postureTypes;
      } catch (e) {
        console.error("Failed to parse analysis data:", e);
      }
    }

    const rec = getRecommendedExercises(postureTypes);
    const exerciseRoutine = getExerciseRoutine(rec);
    const totalDuration = calculateRoutineDuration(exerciseRoutine);

    setRecommendation(rec);
    setRoutine(exerciseRoutine);
    setDuration(totalDuration);
  }, []);

  if (!recommendation) {
    return (
      <div className="container py-8 px-4">
        <div className="flex items-center justify-center min-h-[400px]">
          <p>운동 추천을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-2">맞춤 운동 추천</h1>
        <p className="text-muted-foreground mb-6">
          자세 분석 결과를 바탕으로 추천된 운동입니다.
        </p>

        {/* Summary Card */}
        <Card className="mb-8">
          <CardContent className="py-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="font-semibold mb-2">감지된 자세 유형</h3>
                <div className="flex flex-wrap gap-2">
                  {recommendation.postureTypes.map((type) => (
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

              <div className="flex gap-6 text-center">
                <div>
                  <div className="flex items-center justify-center gap-2 text-2xl font-bold text-rehab-primary">
                    <StretchVertical className="h-6 w-6" />
                    {recommendation.stretching.length}
                  </div>
                  <p className="text-sm text-muted-foreground">스트레칭</p>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-2 text-2xl font-bold text-rehab-secondary">
                    <Dumbbell className="h-6 w-6" />
                    {recommendation.strengthening.length}
                  </div>
                  <p className="text-sm text-muted-foreground">근력강화</p>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-2 text-2xl font-bold">
                    <Clock className="h-6 w-6" />
                    ~{duration}분
                  </div>
                  <p className="text-sm text-muted-foreground">예상 시간</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Exercise Tabs */}
        <Tabs defaultValue="routine" className="mb-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="routine">추천 루틴</TabsTrigger>
            <TabsTrigger value="stretching">스트레칭</TabsTrigger>
            <TabsTrigger value="strengthening">근력강화</TabsTrigger>
          </TabsList>

          <TabsContent value="routine" className="mt-4 space-y-4">
            <div className="bg-muted/50 rounded-lg p-4 mb-4">
              <h3 className="font-semibold mb-1">오늘의 추천 루틴</h3>
              <p className="text-sm text-muted-foreground">
                스트레칭으로 시작해서 근력 운동 후 쿨다운으로 마무리합니다.
              </p>
            </div>
            {routine.map((exercise, index) => (
              <ExerciseCard key={exercise.id} exercise={exercise} index={index} />
            ))}
          </TabsContent>

          <TabsContent value="stretching" className="mt-4 space-y-4">
            {recommendation.stretching.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                추천 스트레칭이 없습니다.
              </p>
            ) : (
              recommendation.stretching.map((exercise, index) => (
                <ExerciseCard key={exercise.id} exercise={exercise} index={index} />
              ))
            )}
          </TabsContent>

          <TabsContent value="strengthening" className="mt-4 space-y-4">
            {recommendation.strengthening.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                추천 근력강화 운동이 없습니다.
              </p>
            ) : (
              recommendation.strengthening.map((exercise, index) => (
                <ExerciseCard key={exercise.id} exercise={exercise} index={index} />
              ))
            )}
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild variant="outline" className="gap-2">
            <Link href="/exercise/squat">
              <Activity className="h-4 w-4" />
              실시간 스쿼트 분석
            </Link>
          </Button>
          <Button asChild className="gap-2">
            <Link href="/result">
              내 운동 기록 보기
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
