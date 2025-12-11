"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { PostureAnalysisResult, Severity } from "@/types/database";
import { getSeverityColor } from "@/lib/analysis-static/utils";
import { CheckCircle, AlertTriangle, AlertCircle, XCircle } from "lucide-react";

interface ResultCardProps {
  results: PostureAnalysisResult[];
  title: string;
}

const severityLabels: Record<Severity, string> = {
  normal: "정상",
  mild: "경미",
  moderate: "중등도",
  severe: "심각",
};

const typeLabels: Record<string, string> = {
  shoulder_level: "어깨 수평",
  pelvis_level: "골반 수평",
  trunk_alignment: "몸통 정렬",
  knee_alignment: "무릎 정렬",
  forward_head: "거북목",
  rounded_shoulder: "둥근 어깨",
  anterior_pelvic_tilt: "골반 전방 경사",
  posterior_pelvic_tilt: "골반 후방 경사",
  kyphosis: "등 굽음 (흉추 후만)",
  lordosis: "요추 전만",
  normal_spine: "척추 곡선",
  knee_hyperextension: "무릎 과신전",
  spine_deviation: "척추 측만",
  shoulder_rotation: "어깨 회전",
  hip_rotation: "골반 회전",
  shoulder_hip_alignment: "어깨-골반 정렬",
  head_tilt: "머리 기울기",
  pelvic_tilt: "골반 기울기",
};

function getSeverityIcon(severity: Severity) {
  switch (severity) {
    case "normal":
      return <CheckCircle className="h-4 w-4" />;
    case "mild":
      return <AlertTriangle className="h-4 w-4" />;
    case "moderate":
      return <AlertCircle className="h-4 w-4" />;
    case "severe":
      return <XCircle className="h-4 w-4" />;
  }
}

export function ResultCard({ results, title }: ResultCardProps) {
  if (results.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            분석 결과가 없습니다. 촬영을 다시 시도해주세요.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {results.map((result, index) => (
          <div
            key={index}
            className="flex flex-col gap-2 p-3 rounded-lg bg-muted/50"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">
                {typeLabels[result.type] || result.type}
              </span>
              <Badge
                variant="outline"
                style={{
                  borderColor: getSeverityColor(result.severity),
                  color: getSeverityColor(result.severity),
                }}
                className="flex items-center gap-1"
              >
                {getSeverityIcon(result.severity)}
                {severityLabels[result.severity]}
              </Badge>
            </div>

            <p className="text-sm text-muted-foreground">{result.description}</p>

            {result.angle !== undefined && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>측정값: {Math.abs(result.angle).toFixed(1)}°</span>
                <span>|</span>
                <span>점수: {result.score}/100</span>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
