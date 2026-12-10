
import { useState } from "react";
import {
  MdOutlineKeyboardArrowUp,
  MdOutlineKeyboardArrowDown,
} from "react-icons/md";

import Roadmap from "../Roadmap";

import type { AnalysisResult } from "../../types/analysis";

interface ResultsRoadmapProps {
  roadmap: AnalysisResult["roadmap"];
}

const PREVIEW_COUNT = 3;

export default function ResultsRoadmap({
  roadmap,
}: ResultsRoadmapProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-2xl bg-white p-6 shadow-lg lg:w-1/2">
      <h2 className="mb-4 text-xl font-semibold text-gray-700">
        Improvement Roadmap
      </h2>

      <Roadmap
        roadmap={
          expanded
            ? roadmap
            : roadmap.slice(0, PREVIEW_COUNT)
        }
      />

      {roadmap.length > PREVIEW_COUNT && (
        <div className="mt-4 flex justify-end">
          <button
            onClick={() => setExpanded((value) => !value)}
            className="flex cursor-pointer items-center gap-1 text-sm font-medium text-indigo-600 transition hover:text-indigo-800"
          >
            {expanded ? (
              <>
                Collapse roadmap
                <MdOutlineKeyboardArrowUp size={18} />
              </>
            ) : (
              <>
                Expand roadmap
                <MdOutlineKeyboardArrowDown size={18} />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
