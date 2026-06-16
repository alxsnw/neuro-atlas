"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { saveItems } from "@/lib/store";
import type { CultureItem, CultureType } from "@/types";
import { Film, Book, Music, Disc, Plus, Trash2, ArrowRight, ArrowLeft } from "lucide-react";

const TYPE_ICONS: Record<CultureType, React.ReactNode> = {
  film: <Film className="h-4 w-4" />,
  book: <Book className="h-4 w-4" />,
  album: <Disc className="h-4 w-4" />,
  song: <Music className="h-4 w-4" />,
};

const TYPE_COLORS: Record<CultureType, string> = {
  film: "border-b-accent",
  book: "border-b-blue-500",
  album: "border-b-green-500",
  song: "border-b-yellow-500",
};

const emptyItem = (): Omit<CultureItem, "id" | "created_at"> => ({
  type: "film",
  title: "",
  creator: "",
  year: new Date().getFullYear(),
  note: "",
  tags: [],
});

export default function OnboardingPage() {
  const router = useRouter();
  const [items, setItems] = useState<Omit<CultureItem, "id" | "created_at">[]>([emptyItem()]);
  const [step, setStep] = useState<"add" | "review">("add");
  const [saving, setSaving] = useState(false);

  const updateItem = (index: number, field: string, value: string | number | string[]) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  };

  const addItem = () => setItems((prev) => [...prev, emptyItem()]);

  const removeItem = (index: number) => setItems((prev) => prev.filter((_, i) => i !== index));

  const addTag = (index: number, tag: string) => {
    if (!tag.trim()) return;
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, tags: [...new Set([...item.tags, tag.trim().toLowerCase()])] } : item,
      ),
    );
  };

  const removeTag = (index: number, tag: string) => {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, tags: item.tags.filter((t) => t !== tag) } : item,
      ),
    );
  };

  const saveAndContinue = async () => {
    setSaving(true);
    try {
      await saveItems(
        items.map((item) => ({
          type: item.type,
          title: item.title,
          creator: item.creator,
          year: item.year,
          note: item.note,
          tags: item.tags,
        })),
      );
      router.push("/library");
    } catch (err) {
      console.error("Save error:", err);
      router.push("/library");
    } finally {
      setSaving(false);
    }
  };

  if (step === "review") {
    return (
      <main className="min-h-screen py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <button onClick={() => setStep("add")} className="flex items-center gap-2 text-muted hover:text-foreground transition-colors mb-8">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>

          <div className="mb-10">
            <div className="text-xs font-mono text-accent uppercase tracking-[0.2em] mb-2">Step 2 of 2</div>
            <h1 className="text-3xl font-light text-foreground">Review Your Selection</h1>
            <p className="text-muted mt-2">{items.length} objects — you can add more or edit before analyzing.</p>
          </div>

          <div className="space-y-3 mb-10">
            {items.map((item, i) => (
              <div key={i} className={`rounded-xl border border-border bg-surface p-4 border-l-2 ${TYPE_COLORS[item.type]}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-accent shrink-0">{TYPE_ICONS[item.type]}</span>
                    <div className="min-w-0">
                      <div className="text-foreground font-medium truncate">{item.title || "Untitled"}</div>
                      <div className="text-sm text-muted truncate">{item.creator} · {item.year}</div>
                    </div>
                  </div>
                  <button onClick={() => removeItem(i)} className="text-muted hover:text-red-400 shrink-0">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {item.note && <p className="text-sm text-muted mt-2 line-clamp-2">{item.note}</p>}
                {item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {item.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">{tag}</Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-4">
            <Button onClick={addItem} variant="outline">
              <Plus className="h-4 w-4 mr-2" /> Add More
            </Button>
            <Button onClick={saveAndContinue} disabled={saving}>
              {saving ? "Saving..." : "Save & Continue"}
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen py-20 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-10">
          <div className="text-xs font-mono text-accent uppercase tracking-[0.2em] mb-2">Step 1 of 2</div>
          <h1 className="text-3xl font-light text-foreground">Add the objects that shaped you</h1>
          <p className="text-muted mt-2">
            Films, books, albums, songs — add 8–12 objects that left a mark on you.
            The more personal your notes, the richer your atlas.
          </p>
        </div>

        <div className="space-y-8 mb-10">
          {items.map((item, index) => (
            <div key={index} className="rounded-xl border border-border bg-surface p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex gap-2">
                  {(["film", "book", "album", "song"] as CultureType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => updateItem(index, "type", type)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        item.type === type
                          ? "bg-accent-dim text-accent"
                          : "text-muted hover:text-foreground bg-surface-elevated"
                      }`}
                    >
                      {TYPE_ICONS[type]}
                      {type}
                    </button>
                  ))}
                </div>
                {items.length > 1 && (
                  <button onClick={() => removeItem(index)} className="text-muted hover:text-red-400">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    placeholder="e.g. Stalker"
                    value={item.title}
                    onChange={(e) => updateItem(index, "title", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Creator</Label>
                  <Input
                    placeholder="e.g. Andrei Tarkovsky"
                    value={item.creator}
                    onChange={(e) => updateItem(index, "creator", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Year</Label>
                  <Input
                    type="number"
                    placeholder="1979"
                    value={item.year || ""}
                    onChange={(e) => updateItem(index, "year", parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <Label>Personal note</Label>
                <textarea
                  className="flex min-h-[80px] w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent resize-none"
                  placeholder="Why does this matter to you?"
                  value={item.note}
                  onChange={(e) => updateItem(index, "note", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Tags</Label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {item.tags.map((tag) => (
                    <Badge key={tag} variant="default" className="cursor-pointer" onClick={() => removeTag(index, tag)}>
                      {tag} ×
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a tag..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag(index, (e.target as HTMLInputElement).value);
                        (e.target as HTMLInputElement).value = "";
                      }
                    }}
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={(e) => {
                      const input = (e.target as HTMLElement)
                        .closest(".space-y-2")
                        ?.querySelector("input");
                      if (input) {
                        addTag(index, input.value);
                        input.value = "";
                      }
                    }}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-4">
          <Button onClick={addItem} variant="outline">
            <Plus className="h-4 w-4 mr-2" /> Add Object
          </Button>
          <Button onClick={() => setStep("review")}>
            Review ({items.length})
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>
    </main>
  );
}
