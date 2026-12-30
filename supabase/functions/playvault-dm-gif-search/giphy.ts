export type GiphySearchItem = {
  id: string;
  title: string;
  preview_url: string;
  media_url: string;
  width: number;
  height: number;
};

const allowedHost = /^(?:media\\d*|i)\\.giphy\\.com$/i;

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function positiveDimension(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.min(Math.floor(n), 10000) : 0;
}

export function isAllowedGiphyMediaUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      !url.username && !url.password &&
      allowedHost.test(url.hostname) &&
      /\\.gif$/i.test(url.pathname);
  } catch {
    return false;
  }
}

export function normalizeGiphyQuery(value: unknown): string {
  return typeof value === "string"
    ? value.trim().replace(/[\\u0000-\\u001f\\u007f]/g, "").slice(0, 80)
    : "";
}

export function normalizeGiphyOffset(value: unknown): number {
  return Number.isInteger(value) ? Math.max(0, Math.min(Number(value), 500)) : 0;
}

export function sanitizeGiphyItem(value: unknown): GiphySearchItem | null {
  const item = record(value);
  const images = record(item.images);
  const preview = images.fixed_width_small ?? images.preview_gif ?? images.fixed_width;
  const full = images.original ?? images.fixed_width;
  const previewUrl = record(preview).url;
  const fullRecord = record(full);
  const mediaUrl = fullRecord.url;
  if (typeof previewUrl !== "string" || !isAllowedGiphyMediaUrl(previewUrl) ||
      !isAllowedGiphyMediaUrl(mediaUrl)) return null;

  const title = typeof item.title === "string"
    ? item.title.replace(/[\\u0000-\\u001f\\u007f]/g, "").slice(0, 120)
    : "GIF";
  return {
    id: typeof item.id === "string" ? item.id.slice(0, 80) : "",
    title: title || "GIF",
    preview_url: previewUrl,
    media_url: mediaUrl,
    width: positiveDimension(fullRecord.width),
    height: positiveDimension(fullRecord.height)
  };
}

export function sanitizeGiphyPayload(payload: unknown): GiphySearchItem[] {
  const data = record(payload).data;
  if (!Array.isArray(data)) return [];
  return data.slice(0, 18).flatMap((item) => {
    const clean = sanitizeGiphyItem(item);
    return clean ? [clean] : [];
  });
}
