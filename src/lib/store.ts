import type { CultureItem } from "@/types";

const STORAGE_KEY = "neuro-atlas-items";

function isSupabaseConfigured(): boolean {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export async function getItems(): Promise<CultureItem[]> {
  if (isSupabaseConfigured()) {
    const { supabase } = await import("./supabase");
    const { data, error } = await supabase
      .from("items")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) return data as CultureItem[];
  }

  // localStorage fallback
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export async function saveItems(items: Omit<CultureItem, "id">[]): Promise<CultureItem[]> {
  if (isSupabaseConfigured()) {
    const { supabase } = await import("./supabase");
    const { data, error } = await supabase
      .from("items")
      .insert(items)
      .select();
    if (!error && data) return data as CultureItem[];
  }

  // localStorage fallback
  const existing = await getItems();
  const newItems = items.map((item) => ({
    ...item,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  }));
  const all = [...newItems, ...existing];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  return newItems;
}

export async function deleteItem(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const { supabase } = await import("./supabase");
    await supabase.from("items").delete().eq("id", id);
    return;
  }

  const items = await getItems();
  const filtered = items.filter((item) => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export async function clearItems(): Promise<void> {
  if (isSupabaseConfigured()) {
    const { supabase } = await import("./supabase");
    await supabase.from("items").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    return;
  }

  localStorage.removeItem(STORAGE_KEY);
}
