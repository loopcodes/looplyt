
import { useLocation, useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import AnalysisLoader from "../components/Loader";

import ResultsDashboard from "../components/results/ResultsDashboard";
import ResultsError from "../components/results/ResultsError";

import { useWebsiteAnalysis } from "../hooks/useAnalysis";

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state as { url?: string } | null;
  const url = state?.url;

  const { data, loading, error, retry } =
    useWebsiteAnalysis(url);

  if (!url) {
    return (
      <>
        <Navbar />
        <ResultsError
          type="missing-url"
          onHome={() => navigate("/")}
        />
      </>
    );
  }

  if (loading) {
    return <AnalysisLoader />;
  }

  if (error || !data) {
    return (
      <div>
        <Navbar />

        <ResultsError
          type="failed"
          message={error}
          url={url}
          onRetry={retry}
          onHome={() => navigate("/")}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-400/10 via-purple-400/10 to-sky-400/10">
      <Navbar />

      <ResultsDashboard
        result={data.analysis}
        screenshots={data.screenshots}
      />
    </div>
  );
}
