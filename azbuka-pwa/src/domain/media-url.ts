const ABSOLUTE_URL_PATTERN = /^(?:https?:|data:|blob:)/i;

export function resolveMediaUrl(key: string): string {
  const trimmed = key.trim();
  if (trimmed === "") {
    return "";
  }
  if (trimmed.startsWith("/") || ABSOLUTE_URL_PATTERN.test(trimmed)) {
    return trimmed;
  }
  return `/${trimmed}`;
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
