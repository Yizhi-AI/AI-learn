import type { ProviderId } from "@/config/providers";

export type DistillationMode = "map" | "preview" | "full";

export type CourseMapSnapshot = {
  prompt: string;
  sourceSignature: string;
  providerId: ProviderId;
  model: string;
  result: string;
};

export type PreviewSnapshot = {
  prompt: string;
  sourceSignature: string;
  result: string;
};

export type DistillationRequest = {
  provider: ProviderId;
  model: string;
  apiKey: string;
  customUrl: string;
  prompt: string;
  source: string;
  courseMap?: string;
  mode: DistillationMode;
  expectedSubject: string;
};

export async function requestDistillation(input: DistillationRequest) {
  const response = await fetch("/api/distill", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = (await response.json()) as {
    result?: string;
    error?: string;
  };

  if (!response.ok || !data.result) {
    throw new Error(data.error || "模型没有返回可用结果");
  }
  return data.result;
}

export function extractSourceClues(markdown: string) {
  const hidden = Array.from(
    markdown.matchAll(/<!--\s*SOURCE:\s*(.*?)\s*-->/gi),
    (match) => match[1].trim(),
  );
  const visible = Array.from(
    markdown.matchAll(/^来源线索[:：]\s*(.+)$/gim),
    (match) => match[1].trim(),
  );
  return Array.from(new Set([...hidden, ...visible])).filter(Boolean);
}

export function stripSourceClues(markdown: string) {
  return markdown
    .replace(/\n?<!--\s*SOURCE:\s*.*?\s*-->\n?/gi, "\n")
    .replace(/^来源线索[:：]\s*.+$/gim, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
