const ABSOLUTE_URL_PATTERN = /^(?:https?:|data:|blob:|\/)/i;

function joinBase(baseUrl: string, path: string): string {
  const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return `${base}${path.replace(/^\.?\//, "")}`;
}

export function resolveMediaUrl(key: string, baseUrl = import.meta.env.BASE_URL): string {
  const trimmed = key.trim();
  if (trimmed === "") {
    return "";
  }
  if (ABSOLUTE_URL_PATTERN.test(trimmed)) {
    return trimmed;
  }
  return joinBase(baseUrl, trimmed);
}

export function toThumbnailKey(key: string): string {
  const trimmed = key.trim();
  if (trimmed === "" || ABSOLUTE_URL_PATTERN.test(trimmed) || !trimmed.includes("/generated/")) {
    return trimmed;
  }
  return trimmed.replace("/generated/", "/generated/thumbs/");
}

export function describeMediaKey(key: string): string {
  const trimmed = key.trim();
  if (trimmed === "") {
    return "";
  }
  if (trimmed.startsWith("data:")) {
    return `встроенный файл (${Math.ceil(trimmed.length / 1024)} КБ)`;
  }
  if (trimmed.startsWith("blob:")) {
    return "временный файл";
  }
  return trimmed.length > 120 ? `${trimmed.slice(0, 117)}...` : trimmed;
}
