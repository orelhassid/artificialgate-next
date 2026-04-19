"use client";

import type {
  PromptTemplate,
  TemplateCategory,
  HistoryItem,
  UserProfile,
  AppSettings,
  GenerateRequest,
  GenerateResponse,
  OutputInstructionCatalog,
} from "@/types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error ?? `Request failed: ${res.status}`);
  }
  return data as T;
}

// ── Generate ──────────────────────────────────────────────────────────────────

export async function generate(payload: GenerateRequest): Promise<GenerateResponse> {
  return request("/api/generate", { method: "POST", body: JSON.stringify(payload) });
}

export async function generateStream(
  payload: GenerateRequest,
  onToken: (token: string) => void,
  onComplete: (full: string) => void,
  onError: (err: Error) => void,
  onGrounding?: (g: { webSearchQueries: string[]; sources: { title: string; uri: string }[] }) => void,
  onPhase?: (phase: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  let response: Response;
  try {
    response = await fetch("/api/generate/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (err: unknown) {
    if ((err as Error)?.name === "AbortError") return;
    onError(err instanceof Error ? err : new Error(String(err)));
    return;
  }

  if (!response.ok || !response.body) {
    onError(new Error(`Stream request failed: ${response.status}`));
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let fullText = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() ?? "";
      for (const block of blocks) {
        const dataLines = block
          .split(/\r?\n/)
          .filter((l) => l.startsWith("data:"))
          .map((l) => l.slice(5).trimStart());
        if (!dataLines.length) continue;
        let event: Record<string, unknown>;
        try {
          event = JSON.parse(dataLines.join("\n"));
        } catch {
          continue;
        }
        if (event.error) { onError(new Error(String(event.error))); return; }
        if (typeof event.phase === "string") onPhase?.(event.phase);
        if (event.grounding) onGrounding?.(event.grounding as never);
        if (typeof event.token === "string" && event.token) {
          fullText += event.token;
          onToken(event.token);
        }
        if (event.done === true) { onComplete(fullText); return; }
      }
    }
  } catch (err: unknown) {
    if ((err as Error)?.name !== "AbortError") {
      onError(err instanceof Error ? err : new Error(String(err)));
    }
    return;
  }
  onComplete(fullText);
}

// ── Templates ─────────────────────────────────────────────────────────────────

export async function listTemplates(): Promise<{ templates: PromptTemplate[] }> {
  return request("/api/templates");
}

export async function createTemplate(t: Partial<PromptTemplate>): Promise<{ template: PromptTemplate }> {
  return request("/api/templates", { method: "POST", body: JSON.stringify(t) });
}

export async function getTemplate(id: string): Promise<{ template: PromptTemplate }> {
  return request(`/api/templates/${id}`);
}

export async function updateTemplate(id: string, t: Partial<PromptTemplate>): Promise<{ template: PromptTemplate }> {
  return request(`/api/templates/${id}`, { method: "PATCH", body: JSON.stringify(t) });
}

export async function deleteTemplate(id: string): Promise<{ success: boolean }> {
  return request(`/api/templates/${id}`, { method: "DELETE" });
}

// ── Categories ────────────────────────────────────────────────────────────────

export async function listCategories(): Promise<{ categories: TemplateCategory[] }> {
  return request("/api/categories");
}

export async function createCategory(name: string, nameEn?: string): Promise<{ categories: TemplateCategory[] }> {
  return request("/api/categories", { method: "POST", body: JSON.stringify({ name, nameEn }) });
}

export async function updateCategory(id: string, name: string, nameEn?: string | null): Promise<{ categories: TemplateCategory[] }> {
  return request(`/api/categories/${id}`, { method: "PATCH", body: JSON.stringify({ name, nameEn }) });
}

export async function deleteCategory(id: string, replacementId: string): Promise<{ categories: TemplateCategory[] }> {
  return request(`/api/categories/${id}`, { method: "DELETE", body: JSON.stringify({ replacementCategoryId: replacementId }) });
}

// ── History ───────────────────────────────────────────────────────────────────

export async function listHistory(page = 1, perPage = 50): Promise<{ history: HistoryItem[]; total: number }> {
  return request(`/api/history?page=${page}&per_page=${perPage}`);
}

export async function clearHistory(): Promise<{ success: boolean }> {
  return request("/api/history", { method: "DELETE" });
}

// ── Profile ───────────────────────────────────────────────────────────────────

export async function getProfile(): Promise<{ profile: UserProfile }> {
  return request("/api/profile");
}

export async function updateProfile(data: Partial<UserProfile>): Promise<{ profile: UserProfile }> {
  return request("/api/profile", { method: "PATCH", body: JSON.stringify(data) });
}

// ── Preferences ───────────────────────────────────────────────────────────────

export async function getPreferences(): Promise<{ preferences: AppSettings }> {
  return request("/api/preferences");
}

export async function updatePreferences(prefs: Partial<AppSettings>): Promise<{ preferences: AppSettings }> {
  return request("/api/preferences", { method: "POST", body: JSON.stringify(prefs) });
}

// ── Catalog ───────────────────────────────────────────────────────────────────

export async function getPublicCatalog(): Promise<{ templates: PromptTemplate[] }> {
  return request("/api/catalog");
}

// ── Output Instruction Catalog ────────────────────────────────────────────────

export async function getOutputInstructionCatalog(): Promise<{ catalog: OutputInstructionCatalog }> {
  return request("/api/admin/output-instruction-catalog");
}

export async function updateOutputInstructionCatalog(catalog: OutputInstructionCatalog): Promise<{ catalog: OutputInstructionCatalog }> {
  return request("/api/admin/output-instruction-catalog", { method: "PUT", body: JSON.stringify({ catalog }) });
}

// ── Admin Users ───────────────────────────────────────────────────────────────

export async function listAdminUsers(params: {
  page?: number; per_page?: number; s?: string; filter_role?: string;
}): Promise<{ users: UserProfile[]; total: number; total_pages: number }> {
  const q = new URLSearchParams();
  if (params.page) q.set("page", String(params.page));
  if (params.per_page) q.set("per_page", String(params.per_page));
  if (params.s) q.set("s", params.s);
  if (params.filter_role) q.set("filter_role", params.filter_role);
  return request(`/api/admin/users?${q.toString()}`);
}

export async function patchAdminUser(id: string, body: Partial<UserProfile>): Promise<{ user: UserProfile }> {
  return request(`/api/admin/users/${id}`, { method: "PATCH", body: JSON.stringify(body) });
}
