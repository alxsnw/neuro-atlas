"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getItems, deleteItem as deleteStoreItem } from "@/lib/store";
import type { CultureItem, CultureType } from "@/types";
import { Film, Book, Music, Disc, Plus, Trash2, Sparkles } from "lucide-react";
import Link from "next/link";

const TYPE_ICONS: Record<CultureType, React.ReactNode> = {
  film: <Film className="h-4 w-4" />,
  book: <Book className="h-4 w-4" />,
  album: <Disc className="h-4 w-4" />,
  song: <Music className="h-4 w-4" />,
};

const TYPE_COLORS: Record<CultureType, string> = {
  film: "border-l-accent",
  book: "border-l-blue-500",
  album: "border-l-green-500",
  song: "border-l-yellow-500",
};

export default function LibraryPage() {
  const router = useRouter();
  const [items, setItems] = useState<CultureItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    const data = await getItems();
    if (data) setItems(data);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    await deleteStoreItem(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <main className="min-h-screen py-20 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <div>
            <div className="text-xs font-mono text-accent uppercase tracking-[0.2em] mb-2">Your Library</div>
            <h1 className="text-3xl font-light text-foreground">
              {loading ? "Loading..." : `${items.length} objects`}
            </h1>
          </div>
          <div className="flex gap-3">
            <Link href="/onboarding">
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" /> Add
              </Button>
            </Link>
            <Button onClick={() => router.push("/analyze")} disabled={items.length < 3}>
              <Sparkles className="h-4 w-4 mr-2" /> Analyze
            </Button>
          </div>
        </div>

        {items.length < 3 && (
          <div className="rounded-xl border border-border bg-surface p-4 mb-8">
            <p className="text-sm text-muted">
              Add at least 3 objects to run the analysis. The more you add, the richer your atlas.
            </p>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-20 rounded-xl bg-surface-elevated animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted mb-6">No objects yet. Start building your atlas.</p>
            <Link href="/onboarding">
              <Button>Add Your First Object</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className={`rounded-xl border border-border bg-surface p-4 border-l-2 ${TYPE_COLORS[item.type as CultureType] || "border-l-border"} flex items-start justify-between gap-4`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="text-accent shrink-0 mt-0.5">
                    {TYPE_ICONS[item.type as CultureType]}
                  </span>
                  <div className="min-w-0">
                    <div className="text-foreground font-medium">{item.title}</div>
                    <div className="text-sm text-muted">
                      {item.creator}
                      {item.year ? ` · ${item.year}` : ""}
                    </div>
                    {item.note && (
                      <p className="text-sm text-muted mt-1 line-clamp-2">{item.note}</p>
                    )}
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {item.tags.map((tag) => (
                          <Badge key={tag} variant="secondary">{tag}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="text-muted hover:text-red-400 transition-colors mt-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
