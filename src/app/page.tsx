"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden">
      {mounted && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] opacity-[0.03]" viewBox="0 0 800 800">
            <circle cx="400" cy="400" r="300" fill="none" stroke="#00f0ff" strokeWidth="0.5" />
            <circle cx="400" cy="400" r="200" fill="none" stroke="#00f0ff" strokeWidth="0.3" />
            <circle cx="400" cy="400" r="100" fill="none" stroke="#00f0ff" strokeWidth="0.2" />
            <line x1="100" y1="400" x2="700" y2="400" stroke="#00f0ff" strokeWidth="0.3" opacity="0.5" />
            <line x1="400" y1="100" x2="400" y2="700" stroke="#00f0ff" strokeWidth="0.3" opacity="0.5" />
            {Array.from({ length: 30 }).map((_, i) => (
              <circle
                key={i}
                cx={100 + Math.random() * 600}
                cy={100 + Math.random() * 600}
                r={1 + Math.random() * 2}
                fill="#00f0ff"
                opacity={0.2 + Math.random() * 0.4}
              />
            ))}
          </svg>
        </div>
      )}

      <div className="relative z-10 max-w-2xl text-center">
        <div className="mb-6 inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-accent animate-pulse-glow" />
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-muted">v0.1 — Pre-release</span>
        </div>

        <h1 className="text-5xl sm:text-7xl font-light tracking-tight text-foreground mb-4">
          Neuro
          <span className="text-accent font-normal"> Atlas</span>
        </h1>

        <p className="text-lg text-muted leading-relaxed mb-10 max-w-lg mx-auto">
          Map the culture that shaped you.
          <br />
          Add the films, books, albums, and songs that matter.
          <br />
          Discover the hidden patterns in what you love.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/onboarding">
            <Button size="lg" className="w-full sm:w-auto">
              Start Mapping
            </Button>
          </Link>
          <Link href="/library">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              Continue
            </Button>
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-3 gap-6 max-w-md mx-auto">
          {[
            { label: "Add", desc: "8–12 objects" },
            { label: "Analyze", desc: "AI finds patterns" },
            { label: "Discover", desc: "your semantic map" },
          ].map((step) => (
            <div key={step.label} className="text-center">
              <div className="text-xs font-mono text-accent mb-1">{step.label}</div>
              <div className="text-sm text-muted">{step.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
