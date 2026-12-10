
import {
  FaExclamationCircle,
  FaRedoAlt,
  FaHome,
} from "react-icons/fa";

interface ResultsErrorProps {
  type: "missing-url" | "failed";
  message?: string;
  url?: string;
  onRetry?: () => void;
  onHome: () => void;
}

export default function ResultsError({
  type,
  message,
  url,
  onRetry,
  onHome,
}: ResultsErrorProps) {
  const isMissingUrl = type === "missing-url";

  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-400/10 via-purple-400/10 to-sky-400/10">
      <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-xl md:p-10">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <FaExclamationCircle className="text-3xl text-red-500" />
          </div>

          <h1 className="mb-3 text-2xl font-bold text-gray-800">
            {isMissingUrl
              ? "No website provided"
              : "Analysis unsuccessful"}
          </h1>

          <p className="mb-6 leading-relaxed text-gray-600">
            {isMissingUrl
              ? "Please return to the homepage and enter a website URL to analyze."
              : message ||
                "We couldn't retrieve an analysis for this website."}
          </p>

          {!isMissingUrl && url && (
            <p className="mb-8 break-all text-sm text-gray-400">
              {url}
            </p>
          )}

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            {!isMissingUrl && onRetry && (
              <button
                onClick={onRetry}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-md transition hover:bg-indigo-700"
              >
                <FaRedoAlt />
                Try Again
              </button>
            )}

            <button
              onClick={onHome}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              <FaHome />
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
