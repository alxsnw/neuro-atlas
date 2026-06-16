"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { getItems } from "@/lib/store";
import type { CultureItem, AnalysisResult } from "@/types";

const STAGES = [
  "Reading your library...",
  "Extracting semantic patterns...",
  "Mapping emotional topology...",
  "Identifying archetypes...",
  "Weaving connections...",
  "Building your atlas...",
];

export default function AnalyzePage() {
  const router = useRouter();
  const [stage, setStage] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const startRef = useRef(Date.now());

  useEffect(() => {
    const stageTimer = setInterval(() => {
      setStage((prev) => Math.min(prev + 1, STAGES.length - 1));
    }, 3000);

    const progressTimer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) {
          clearInterval(progressTimer);
          return 95;
        }
        return prev + Math.random() * 3;
      });
    }, 400);

    runAnalysis();

    return () => {
      clearInterval(stageTimer);
      clearInterval(progressTimer);
    };
  }, []);

  const runAnalysis = async () => {
    try {
      const items = await getItems();
      if (!items || items.length === 0) {
        setError("No items found. Add some objects first.");
        return;
      }

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });

      if (!response.ok) throw new Error("Analysis failed");

      const analysis: AnalysisResult = await response.json();

      const elapsed = Date.now() - startRef.current;
      const minDuration = 6000;
      if (elapsed < minDuration) {
        await new Promise((r) => setTimeout(r, minDuration - elapsed));
      }

      setProgress(100);

      localStorage.setItem("neuro-atlas-analysis", JSON.stringify(analysis));
      localStorage.setItem("neuro-atlas-items", JSON.stringify(items));

      setTimeout(() => {
        router.push("/atlas");
      }, 800);
    } catch (err) {
      console.error("Analysis error:", err);
      setError(err instanceof Error ? err.message : "Analysis failed");
      setProgress(0);
    }
  };

  if (error) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="text-red-400 text-lg mb-4">Analysis failed</div>
          <p className="text-muted mb-2">{error}</p>
          <button
            onClick={() => router.push("/library")}
            className="text-accent hover:underline text-sm"
          >
            ← Back to library
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-accent/10"
          style={{ animation: "spin-slow 20s linear infinite" }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-accent/15"
          style={{ animation: "spin-slow 15s linear infinite reverse" }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] rounded-full border border-accent/20"
          style={{ animation: "spin-slow 10s linear infinite" }}
        />
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-accent/30 to-transparent animate-scan-line" />
      </div>

      <div className="relative z-10 text-center max-w-md">
        <div className="mb-6 flex justify-center">
          <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="30" stroke="#00f0ff" strokeWidth="0.5" opacity="0.3" />
            <circle cx="32" cy="32" r="20" stroke="#00f0ff" strokeWidth="0.5" opacity="0.5" />
            <circle cx="32" cy="32" r="10" stroke="#00f0ff" strokeWidth="1" opacity="0.8" />
            <circle cx="32" cy="32" r="3" fill="#00f0ff" opacity="0.8" />
            <line x1="2" y1="32" x2="62" y2="32" stroke="#00f0ff" strokeWidth="0.3" opacity="0.2" />
            <line x1="32" y1="2" x2="32" y2="62" stroke="#00f0ff" strokeWidth="0.3" opacity="0.2" />
          </svg>
        </div>

        <div className="text-xs font-mono text-accent uppercase tracking-[0.3em] mb-3">
          Analyzing
        </div>

        <h2 className="text-lg text-foreground/70 font-light mb-8 min-h-[2rem] transition-all duration-500">
          {STAGES[stage]}
        </h2>

        <div className="w-full max-w-xs mx-auto">
          <div className="h-[1px] w-full bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-accent transition-all duration-300 ease-out rounded-full"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          <div className="mt-2 text-xs font-mono text-muted">
            {Math.round(Math.min(progress, 100))}%
          </div>
        </div>
      </div>
    </main>
  );
}
