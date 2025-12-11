import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Camera,
  BarChart3,
  Dumbbell,
  Activity,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-background to-muted/50">
        <div className="container max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="bg-gradient-to-r from-rehab-primary to-rehab-secondary bg-clip-text text-transparent">
              AI 기반
            </span>{" "}
            정적 자세 분석
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            웹캠만으로 정면, 측면, 후면 자세를 촬영하고 AI가 분석하여 맞춤형
            재활 운동을 추천받으세요.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="gap-2">
              <Link href="/posture/front">
                자세 분석 시작하기
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/exercise/squat">실시간 스쿼트 분석</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="container max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-12">서비스 특징</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-rehab-primary/10 flex items-center justify-center mb-4">
                  <Camera className="h-6 w-6 text-rehab-primary" />
                </div>
                <h3 className="font-semibold mb-2">3방향 자세 촬영</h3>
                <p className="text-sm text-muted-foreground">
                  정면, 측면, 후면 자세를 촬영하여 종합적인 자세 분석을
                  제공합니다.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-rehab-secondary/10 flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-rehab-secondary" />
                </div>
                <h3 className="font-semibold mb-2">AI 자세 분석</h3>
                <p className="text-sm text-muted-foreground">
                  MediaPipe AI가 33개 관절을 추적하여 정확한 자세 유형을
                  분류합니다.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-rehab-accent/10 flex items-center justify-center mb-4">
                  <Dumbbell className="h-6 w-6 text-rehab-accent" />
                </div>
                <h3 className="font-semibold mb-2">맞춤 운동 추천</h3>
                <p className="text-sm text-muted-foreground">
                  분석 결과에 따라 스트레칭 3개, 근력강화 2개의 운동을
                  추천받습니다.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-16 px-4 bg-muted/50">
        <div className="container max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-12">이용 방법</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                step: 1,
                title: "정면 촬영",
                description: "어깨와 골반의 수평 상태를 확인합니다",
              },
              {
                step: 2,
                title: "측면 촬영",
                description: "거북목, 골반 기울기를 분석합니다",
              },
              {
                step: 3,
                title: "후면 촬영",
                description: "척추 측만, 비대칭을 확인합니다",
              },
              {
                step: 4,
                title: "결과 확인",
                description: "종합 리포트와 운동을 추천받습니다",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-10 h-10 rounded-full bg-rehab-primary text-white flex items-center justify-center mx-auto mb-4 text-lg font-bold">
                  {item.step}
                </div>
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Posture Types Section */}
      <section className="py-16 px-4">
        <div className="container max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-4">
            분석 가능한 자세 유형
          </h2>
          <p className="text-center text-muted-foreground mb-12">
            11가지 자세 유형을 분석하여 정확한 진단을 제공합니다
          </p>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[
              "정상 자세",
              "거북목 (Forward Head)",
              "둥근 어깨 (Rounded Shoulder)",
              "골반 전방 경사",
              "골반 후방 경사",
              "스웨이백",
              "일자 허리",
              "등 굽음 (흉추 후만)",
              "요추 전만",
              "척추 측만",
              "무릎 외반 (X다리)",
            ].map((type) => (
              <div
                key={type}
                className="flex items-center gap-2 p-3 rounded-lg bg-muted/50"
              >
                <CheckCircle className="h-4 w-4 text-rehab-success" />
                <span className="text-sm">{type}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-t from-muted/50 to-background">
        <div className="container max-w-4xl mx-auto text-center">
          <Activity className="h-12 w-12 mx-auto mb-6 text-rehab-primary" />
          <h2 className="text-3xl font-bold mb-4">
            지금 바로 자세 분석을 시작하세요
          </h2>
          <p className="text-muted-foreground mb-8">
            무료로 자세를 분석하고 맞춤 운동 추천을 받아보세요.
          </p>
          <Button asChild size="lg" className="gap-2">
            <Link href="/posture/front">
              무료로 시작하기
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
