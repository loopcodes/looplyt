import AuthorityCard from "../AuthorityCard";
import PageSpeedCard from "../PageSpeedCard";
import ScreenshotPreview from "../ScreenshotPreview";
import OverallScore from "../OverallScore";

import type { AnalysisResult } from "../../types/analysis";
import type { Screenshot } from "../../types/screenshot";

interface ResultsOverviewProps {
  result: AnalysisResult;
  screenshots: Screenshot[];
}

export default function ResultsOverview({
  result,
  screenshots,
}: ResultsOverviewProps) {
  return (
    <div className="mb-8 flex flex-col gap-6 lg:flex-row">
      <div className="flex-1">
        <ScreenshotPreview screenshots={screenshots} />
      </div>

      <div className="lg:w-1/3">
        <div className="flex h-full items-center justify-center rounded-2xl bg-white p-6 shadow-lg">
          <OverallScore scores={result.scores} />
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <AuthorityCard
          pageRank={result.authority.pageRank}
          rank={result.authority.rank}
        />

        <PageSpeedCard pageSpeed={result.pageSpeed} />
      </div>
    </div>
  );
}
