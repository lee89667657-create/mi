"use client";

interface PoseGuideOverlayProps {
  type: "front" | "side" | "back";
}

export function PoseGuideOverlay({ type }: PoseGuideOverlayProps) {
  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Center guideline */}
      <line
        x1="200"
        y1="20"
        x2="200"
        y2="280"
        stroke="rgba(14, 165, 233, 0.5)"
        strokeWidth="1"
        strokeDasharray="5,5"
      />

      {/* Shoulder level line */}
      <line
        x1="100"
        y1="80"
        x2="300"
        y2="80"
        stroke="rgba(14, 165, 233, 0.5)"
        strokeWidth="1"
        strokeDasharray="5,5"
      />

      {/* Hip level line */}
      <line
        x1="120"
        y1="160"
        x2="280"
        y2="160"
        stroke="rgba(14, 165, 233, 0.5)"
        strokeWidth="1"
        strokeDasharray="5,5"
      />

      {/* Body outline guide */}
      {type === "front" && (
        <g stroke="rgba(14, 165, 233, 0.6)" strokeWidth="2" fill="none">
          {/* Head */}
          <ellipse cx="200" cy="45" rx="25" ry="30" />
          {/* Shoulders */}
          <path d="M 140 80 Q 170 70 200 70 Q 230 70 260 80" />
          {/* Torso */}
          <path d="M 160 80 L 155 160 M 240 80 L 245 160" />
          {/* Hips */}
          <path d="M 155 160 Q 200 170 245 160" />
          {/* Legs */}
          <path d="M 170 165 L 165 280 M 230 165 L 235 280" />
        </g>
      )}

      {type === "side" && (
        <g stroke="rgba(14, 165, 233, 0.6)" strokeWidth="2" fill="none">
          {/* Head */}
          <ellipse cx="200" cy="45" rx="20" ry="30" />
          {/* Neck and back line */}
          <path d="M 200 75 L 195 90 L 190 160" />
          {/* Front of body */}
          <path d="M 200 75 L 220 90 L 215 160" />
          {/* Legs */}
          <path d="M 195 165 L 200 280 M 210 165 L 205 280" />
        </g>
      )}

      {type === "back" && (
        <g stroke="rgba(14, 165, 233, 0.6)" strokeWidth="2" fill="none">
          {/* Head */}
          <ellipse cx="200" cy="45" rx="25" ry="30" />
          {/* Shoulders */}
          <path d="M 140 80 Q 170 70 200 70 Q 230 70 260 80" />
          {/* Spine line */}
          <line x1="200" y1="70" x2="200" y2="165" strokeDasharray="3,3" />
          {/* Torso */}
          <path d="M 160 80 L 155 160 M 240 80 L 245 160" />
          {/* Hips */}
          <path d="M 155 160 Q 200 170 245 160" />
          {/* Legs */}
          <path d="M 170 165 L 165 280 M 230 165 L 235 280" />
        </g>
      )}

      {/* Instruction text */}
      <text
        x="200"
        y="290"
        textAnchor="middle"
        fill="rgba(14, 165, 233, 0.8)"
        fontSize="12"
        fontWeight="500"
      >
        {type === "front" && "정면을 바라보고 가이드에 맞춰 서세요"}
        {type === "side" && "측면이 보이도록 서세요 (왼쪽 또는 오른쪽)"}
        {type === "back" && "뒷모습이 보이도록 서세요"}
      </text>
    </svg>
  );
}
