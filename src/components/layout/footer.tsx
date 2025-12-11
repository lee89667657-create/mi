import Link from "next/link";
import { Activity } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-muted/50">
      <div className="container px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-rehab-primary" />
              <span className="font-bold">RehabFit AI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              AI 기반 정적 자세 분석으로 당신의 건강한 움직임을 도와드립니다.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">서비스</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/posture/front" className="hover:text-foreground">
                  자세 분석
                </Link>
              </li>
              <li>
                <Link href="/exercise/squat" className="hover:text-foreground">
                  스쿼트 분석
                </Link>
              </li>
              <li>
                <Link href="/recommend" className="hover:text-foreground">
                  운동 추천
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">계정</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/login" className="hover:text-foreground">
                  로그인
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-foreground">
                  회원가입
                </Link>
              </li>
              <li>
                <Link href="/result" className="hover:text-foreground">
                  내 기록
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">정보</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/about" className="hover:text-foreground">
                  서비스 소개
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-foreground">
                  개인정보처리방침
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground">
                  이용약관
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} RehabFit AI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
