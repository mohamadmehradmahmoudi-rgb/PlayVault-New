import {
  isAllowedGiphyMediaUrl,
  normalizeGiphyOffset,
  normalizeGiphyQuery,
  sanitizeGiphyItem,
  sanitizeGiphyPayload
} from "./giphy.ts";

Deno.test("allows only HTTPS GIPHY GIF media hosts", () => {
  for (const host of ["media.giphy.com", "media1.giphy.com", "i.giphy.com"]) {
    if (!isAllowedGiphyMediaUrl(`https://${host}/media/abc/giphy.gif`)) {
      throw new Error(`expected ${host} to be allowed`);
    }
  }
  for (const url of [
    "http://media.giphy.com/media/a.gif",
    "https://media.giphy.com.evil.example/a.gif",
    "https://evil.example/media/a.gif",
    "https://media.giphy.com/media/a.mp4",
    "https://user:pass@media.giphy.com/media/a.gif"
  ]) {
    if (isAllowedGiphyMediaUrl(url)) throw new Error(`unsafe URL accepted: ${url}`);
  }
});

Deno.test("normalizes query and clamps pagination", () => {
  if (normalizeGiphyQuery("  hi\\u0000there  ") !== "hithere") throw new Error("query sanitization failed");
  if (normalizeGiphyQuery("x".repeat(90)).length !== 80) throw new Error("query length was not capped");
  if (normalizeGiphyOffset(-5) !== 0 || normalizeGiphyOffset(9999) !== 500 ||
      normalizeGiphyOffset(12) !== 12 || normalizeGiphyOffset("12") !== 0) {
    throw new Error("offset normalization failed");
  }
});

Deno.test("sanitizes provider results and drops unsafe media", () => {
  const valid = {
    id: "gif-1",
    title: "safe title",
    images: {
      fixed_width_small: { url: "https://media.giphy.com/media/a/100w.gif" },
      original: { url: "https://i.giphy.com/media/a/giphy.gif", width: "500", height: "300" }
    }
  };
  const clean = sanitizeGiphyItem(valid);
  if (!clean || clean.width !== 500 || clean.height !== 300 || clean.title !== "safe title") {
    throw new Error("valid GIPHY result was not normalized");
  }
  const unsafe = structuredClone(valid);
  unsafe.images.original.url = "https://evil.example/a.gif";
  if (sanitizeGiphyItem(unsafe) !== null) throw new Error("unsafe result was not rejected");
  if (sanitizeGiphyPayload({ data: [valid, unsafe, null] }).length !== 1) {
    throw new Error("payload sanitizer did not filter invalid entries");
  }
});
