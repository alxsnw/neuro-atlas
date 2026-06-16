"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
  NodeProps,
  BackgroundVariant,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { AnalysisResult, CultureItem } from "@/types";
import { InsightPanel } from "@/components/atlas/insight-panel";
import { ArrowLeft } from "lucide-react";

const TYPE_COLORS: Record<string, string> = {
  film: "#00f0ff",
  book: "#3b82f6",
  album: "#22c55e",
  song: "#eab308",
};

function CultureNode({ data }: NodeProps) {
  const d = data as { title: string; creator: string; type: string; note?: string; tags?: string[] };
  const color = TYPE_COLORS[d.type] || "#6b6b80";
  return (
    <div
      className="rounded-xl border px-4 py-3 min-w-[140px] backdrop-blur-sm cursor-pointer hover:border-accent/50 transition-colors"
      style={{
        background: "rgba(20, 20, 22, 0.9)",
        borderColor: `${color}40`,
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: color, width: 8, height: 8 }} />
      <div className="flex items-center gap-2">
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ background: color }}
        />
        <span className="text-xs font-mono uppercase tracking-wider" style={{ color }}>
          {d.type}
        </span>
      </div>
      <div className="text-sm font-medium text-foreground mt-1 truncate max-w-[160px]">
        {d.title}
      </div>
      <div className="text-xs text-muted truncate max-w-[160px]">{d.creator}</div>
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: color, width: 8, height: 8 }}
      />
    </div>
  );
}

const nodeTypes = { cultureNode: CultureNode };

export default function AtlasPage() {
  const router = useRouter();
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [items, setItems] = useState<CultureItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [insightOpen, setInsightOpen] = useState(false);

  const [nodes, setNodes, onNodesChange] = useNodesState<any>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<any>([]);

  useEffect(() => {
    const storedAnalysis = localStorage.getItem("neuro-atlas-analysis");
    const storedItems = localStorage.getItem("neuro-atlas-items");

    if (storedAnalysis && storedItems) {
      const parsedAnalysis = JSON.parse(storedAnalysis) as AnalysisResult;
      const parsedItems = JSON.parse(storedItems) as CultureItem[];
      setAnalysis(parsedAnalysis);
      setItems(parsedItems);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!analysis || items.length === 0) return;

    const centerX = 0;
    const centerY = 0;
    const radius = 250;

    const flowNodes = items.map((item, i) => {
      const angle = (2 * Math.PI * i) / items.length - Math.PI / 2;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);

      return {
        id: item.id || `item-${i}`,
        type: "cultureNode",
        position: { x, y },
        data: {
          title: item.title,
          creator: item.creator,
          type: item.type,
          note: item.note,
          tags: item.tags,
        },
      };
    });

    const flowEdges = analysis.connections.map((conn, i) => {
      const sourceItem = items.find(
        (item) => item.title === conn.source,
      );
      const targetItem = items.find(
        (item) => item.title === conn.target,
      );

      return {
        id: `edge-${i}`,
        source: sourceItem?.id || "",
        target: targetItem?.id || "",
        label: conn.theme,
        style: {
          stroke: "#00f0ff",
          strokeWidth: Math.max(1, conn.strength * 3),
          opacity: Math.max(0.3, conn.strength),
        },
        labelStyle: { fill: "#6b6b80", fontSize: 10, fontFamily: "Geist, monospace" },
      };
    });

    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [analysis, items]);

  const onNodeClick = useCallback(() => {
    setInsightOpen(true);
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-muted">Loading atlas...</div>
      </main>
    );
  }

  if (!analysis || items.length === 0) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="text-lg text-foreground mb-4">No atlas data found</div>
          <p className="text-muted mb-2">Run an analysis first to generate your atlas.</p>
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
    <main className="min-h-screen relative">
      <div className="absolute top-6 left-6 z-10">
        <button
          onClick={() => router.push("/analyze")}
          className="flex items-center gap-2 text-muted hover:text-foreground transition-colors text-sm"
        >
          <ArrowLeft className="h-4 w-4" /> Re-analyze
        </button>
      </div>

      <button
        onClick={() => setInsightOpen(true)}
        className="absolute top-6 right-6 z-10 bg-accent text-background px-4 py-2 rounded-lg text-sm font-medium hover:bg-accent/90 transition-colors"
      >
        View Insights
      </button>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.3}
        maxZoom={2}
        colorMode="dark"
        style={{ background: "#0a0a0b" }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={30}
          size={1}
          color="#1c1c1f"
        />
        <Controls
          showInteractive={false}
          className="bg-surface border border-border rounded-lg [&>button]:text-muted [&>button]:hover:text-foreground [&>button]:border-border"
        />
      </ReactFlow>

      <InsightPanel
        analysis={analysis}
        items={items}
        open={insightOpen}
        onClose={() => setInsightOpen(false)}
      />
    </main>
  );
}
