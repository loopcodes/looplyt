import type { Screenshot } from "./screenshot";

export interface AnalysisResult {
  scores: {
    ux: number;
    accessibility: number;
    seo: number;
    performance: number;
  };
  metrics: {
    lcp: number | null;
    speedIndex: number | null;
    tbt: number | null;
    cls: number | null;
  };
  pageSpeed: number | null;
  authority: {
    rank: string | null;
    pageRank: number;
    pageRankInteger: number;
  };
  suggestions: string[];
  roadmap: {
    task: string;
    impact: string;
  }[];
}

export interface AnalysisResponse {
  analysis: AnalysisResult;
  screenshots: Screenshot[];
}