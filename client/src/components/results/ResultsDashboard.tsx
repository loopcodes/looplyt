
import AnalysisBreakdown from "../AnalysisBreakdown";
import PerformanceBreakdown from "../PerformanceBreakdown";

import ResultsOverview from "./ResultsOverview";
import ResultsSuggestions from "./ResultsSuggestions";
import ResultsRoadmap from "./ResultsRoadmap";

import type { AnalysisResult } from "../../types/analysis";
import type { Screenshot } from "../../types/screenshot";

interface ResultsDashboardProps {
  result: AnalysisResult;
  screenshots: Screenshot[];
}

export default function ResultsDashboard({
  result,
  screenshots,
}: ResultsDashboardProps) {
  return (
    <main className="mx-auto mt-4 max-w-6xl p-2">
      <ResultsOverview
        result={result}
        screenshots={screenshots}
      />

      <AnalysisBreakdown
        scores={result.scores}
        authority={result.authority}
      />

      <PerformanceBreakdown metrics={result.metrics} />

      <div className="flex flex-col gap-6 lg:flex-row">
        <ResultsSuggestions
          suggestions={result.suggestions}
        />

        <ResultsRoadmap roadmap={result.roadmap} />
      </div>
    </main>
  );
}
