"use client";

import type { AnalysisResult, CultureItem } from "@/types";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

interface InsightPanelProps {
  analysis: AnalysisResult | null;
  items: CultureItem[];
  open: boolean;
  onClose: () => void;
}

export function InsightPanel({ analysis, items, open, onClose }: InsightPanelProps) {
  if (!open || !analysis) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[420px] bg-surface border-l border-border z-50 overflow-y-auto">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="text-xs font-mono text-accent uppercase tracking-[0.2em]">
            Atlas Analysis
          </div>
          <button onClick={onClose} className="text-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-8">
          <div>
            <p className="text-sm text-foreground/80 leading-relaxed">{analysis.summary}</p>
          </div>

          <Section title="Dominant Themes">
            <div className="space-y-4">
              {analysis.dominant_themes.map((theme) => (
                <div key={theme.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-foreground">{theme.name}</span>
                    <span className="text-xs font-mono text-accent">
                      {(theme.score * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-1 bg-border rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all duration-700"
                      style={{ width: `${theme.score * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted mt-1">{theme.description}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Archetypes">
            <div className="space-y-3">
              {analysis.archetypes.map((arch) => (
                <div key={arch.name} className="rounded-lg border border-border bg-background p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-foreground">{arch.name}</span>
                    <span className="text-xs font-mono text-accent">
                      {(arch.score * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-xs text-muted">{arch.description}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Emotional Tone">
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(analysis.emotional_tone).map(([emotion, score]) => (
                <div key={emotion} className="rounded-lg border border-border bg-background p-3">
                  <div className="text-xs text-muted capitalize mb-1">{emotion}</div>
                  <div className="text-lg font-mono text-accent">
                    {(score * 100).toFixed(0)}<span className="text-xs text-muted">%</span>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Connections">
            <div className="space-y-3">
              {analysis.connections.map((conn, i) => (
                <div key={i} className="rounded-lg border border-border bg-background p-3">
                  <div className="flex items-center gap-2 text-sm mb-1">
                    <span className="text-foreground">{conn.source}</span>
                    <span className="text-muted">↔</span>
                    <span className="text-foreground">{conn.target}</span>
                    <Badge variant="default" className="ml-auto">
                      {(conn.strength * 100).toFixed(0)}%
                    </Badge>
                  </div>
                  <div className="text-xs text-muted mb-1">
                    <span className="text-accent">{conn.theme}</span>
                  </div>
                  <p className="text-xs text-muted/70">{conn.reason}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Your Objects">
            <div className="flex flex-wrap gap-2">
              {items.map((item) => (
                <Badge key={item.id} variant="outline">
                  {item.title}
                </Badge>
              ))}
            </div>
          </Section>
        </div>

        <div className="mt-8 pt-6 border-t border-border">
          <p className="text-xs text-muted text-center">
            Neuro Atlas · v0.1 · Analysis based on {items.length} objects
          </p>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-mono text-accent uppercase tracking-[0.15em] mb-3">{title}</h3>
      {children}
    </div>
  );
}
