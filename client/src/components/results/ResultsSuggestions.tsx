
import { useState } from "react";
import {
  MdOutlineKeyboardArrowUp,
  MdOutlineKeyboardArrowDown,
} from "react-icons/md";

import SuggestionsList from "../SuggestionsList";

interface ResultsSuggestionsProps {
  suggestions: string[];
}

const PREVIEW_COUNT = 3;

export default function ResultsSuggestions({
  suggestions,
}: ResultsSuggestionsProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="flex-1 rounded-2xl bg-white p-6 shadow-lg">
      <h2 className="mb-4 text-xl font-semibold text-gray-700">
        Suggestions
      </h2>

      <SuggestionsList
        suggestions={
          expanded
            ? suggestions
            : suggestions.slice(0, PREVIEW_COUNT)
        }
      />

      {suggestions.length > PREVIEW_COUNT && (
        <div className="mt-4 flex justify-end">
          <button
            onClick={() => setExpanded((value) => !value)}
            className="flex cursor-pointer items-center gap-1 text-sm font-medium text-indigo-600 transition hover:text-indigo-800"
          >
            {expanded ? (
              <>
                Collapse suggestions
                <MdOutlineKeyboardArrowUp size={18} />
              </>
            ) : (
              <>
                Expand suggestions
                <MdOutlineKeyboardArrowDown size={18} />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
