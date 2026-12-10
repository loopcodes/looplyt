
import { useEffect, useState } from "react";

interface Props {
  scores: {
    ux: number | null;
    accessibility: number | null;
    seo: number | null;
    performance: number | null;
  };
}

const SCORE_WEIGHTS = {
  performance: 0.3,
  accessibility: 0.25,
  seo: 0.25,
  ux: 0.2,
};

function calculateOverallScore(scores: Props["scores"]): number {
  let weightedTotal = 0;
  let availableWeight = 0;

  for (const [category, weight] of Object.entries(SCORE_WEIGHTS)) {
    const score = scores[category as keyof typeof SCORE_WEIGHTS];

    if (
      typeof score === "number" &&
      Number.isFinite(score) &&
      score >= 0 &&
      score <= 100
    ) {
      weightedTotal += score * weight;
      availableWeight += weight;
    }
  }

  if (availableWeight === 0) return 0;

  return Math.round(weightedTotal / availableWeight);
}

export default function OverallScore({ scores }: Props) {
  const percent = calculateOverallScore(scores);

  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const duration = 800;
    const startTime = performance.now();
    const startValue = displayValue;
    const difference = percent - startValue;

    let animationFrame: number;

    const animate = (time: number) => {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const eased = 1 - Math.pow(1 - progress, 3);

      setDisplayValue(
        Math.round(startValue + difference * eased)
      );

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [displayValue, percent]);

  const radius = 70;
  const stroke = 10;
  const circumference = 2 * Math.PI * radius;
  const progress = (displayValue / 100) * circumference;

  const getLabel = (value: number) => {
    if (value >= 90) return "Excellent website quality";
    if (value >= 80) return "Strong website quality";
    if (value >= 70) return "Good, with room for improvement";
    if (value >= 60) return "Several areas need attention";
    if (value >= 50) return "Significant improvements needed";
    return "Major improvements required";
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-3 text-center">
      <h2 className="text-xl font-semibold text-gray-700">
        Overall Score
      </h2>

      <div className="relative h-40 w-40">
        <svg className="-rotate-90 h-full w-full">
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="#e5e7eb"
            strokeWidth={stroke}
            fill="transparent"
          />

          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="#4f46e5"
            strokeWidth={stroke}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            strokeLinecap="round"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-5xl font-extrabold tracking-tight tabular-nums text-indigo-700">
            {displayValue}
          </div>

          <div className="text-xs text-gray-500">/ 100</div>
        </div>
      </div>

      <div className="text-sm font-medium text-gray-600">
        {getLabel(displayValue)}
      </div>
    </div>
  );
}
