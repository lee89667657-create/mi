"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Check, Camera, FileText } from "lucide-react";

interface Step {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
}

const steps: Step[] = [
  {
    id: "front",
    label: "정면 촬영",
    href: "/posture/front",
    icon: <Camera className="h-4 w-4" />,
  },
  {
    id: "side",
    label: "측면 촬영",
    href: "/posture/side",
    icon: <Camera className="h-4 w-4" />,
  },
  {
    id: "back",
    label: "후면 촬영",
    href: "/posture/back",
    icon: <Camera className="h-4 w-4" />,
  },
  {
    id: "report",
    label: "분석 리포트",
    href: "/posture/report",
    icon: <FileText className="h-4 w-4" />,
  },
];

interface NavMenuProps {
  completedSteps?: string[];
}

export function NavMenu({ completedSteps = [] }: NavMenuProps) {
  const pathname = usePathname();

  const getCurrentStepIndex = () => {
    return steps.findIndex((step) => step.href === pathname);
  };

  const currentIndex = getCurrentStepIndex();

  return (
    <nav className="w-full py-4">
      <div className="flex items-center justify-between max-w-2xl mx-auto px-4">
        {steps.map((step, index) => {
          const isCompleted = completedSteps.includes(step.id);
          const isCurrent = step.href === pathname;
          const isAccessible = index <= currentIndex || isCompleted;

          return (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center gap-2">
                <Link
                  href={isAccessible ? step.href : "#"}
                  className={cn(
                    "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all",
                    isCompleted
                      ? "bg-rehab-success border-rehab-success text-white"
                      : isCurrent
                      ? "bg-rehab-primary border-rehab-primary text-white"
                      : isAccessible
                      ? "border-muted-foreground text-muted-foreground hover:border-rehab-primary hover:text-rehab-primary"
                      : "border-muted text-muted cursor-not-allowed"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    step.icon
                  )}
                </Link>
                <span
                  className={cn(
                    "text-xs font-medium text-center",
                    isCurrent
                      ? "text-rehab-primary"
                      : isCompleted
                      ? "text-rehab-success"
                      : "text-muted-foreground"
                  )}
                >
                  {step.label}
                </span>
              </div>

              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "w-12 md:w-20 h-0.5 mx-2 mt-[-1.5rem]",
                    completedSteps.includes(steps[index + 1].id) || index < currentIndex
                      ? "bg-rehab-success"
                      : "bg-muted"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
