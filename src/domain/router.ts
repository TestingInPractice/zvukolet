import { isLetterId, type LetterId } from "./letters";

export type Route =
  | { name: "off" }
  | { name: "phone" }
  | { name: "view"; letterId: LetterId }
  | { name: "sound"; letterId: LetterId }
  | { name: "sounds" }
  | { name: "exercises" }
  | { name: "constructor" }
  | { name: "editor"; letterId: LetterId }
  | { name: "notFound" };

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, "");
  if (path === "" || path === "/") {
    return { name: "off" };
  }

  const parts = path.split("/").filter(Boolean).map(decodeSegment);
  if (parts.length === 1 && parts[0] === "phone") {
    return { name: "phone" };
  }
  if (parts.length === 1 && parts[0] === "exercises") {
    return { name: "exercises" };
  }
  if (parts.length === 1 && parts[0] === "sounds") {
    return { name: "sounds" };
  }
  if (parts.length === 1 && parts[0] === "constructor") {
    return { name: "constructor" };
  }
  if (parts.length === 2 && parts[0] === "view" && isLetterId(parts[1])) {
    return { name: "view", letterId: parts[1] };
  }
  if (parts.length === 2 && parts[0] === "sound" && isLetterId(parts[1])) {
    return { name: "sound", letterId: parts[1] };
  }
  if (parts.length === 2 && parts[0] === "constructor" && isLetterId(parts[1])) {
    return { name: "editor", letterId: parts[1] };
  }
  return { name: "notFound" };
}

export function routeToHash(route: Route): string {
  switch (route.name) {
    case "off":
      return "#/";
    case "phone":
      return "#/phone";
    case "view":
      return `#/view/${encodeURIComponent(route.letterId)}`;
    case "sound":
      return `#/sound/${encodeURIComponent(route.letterId)}`;
    case "exercises":
      return "#/exercises";
    case "sounds":
      return "#/sounds";
    case "constructor":
      return "#/constructor";
    case "editor":
      return `#/constructor/${encodeURIComponent(route.letterId)}`;
    case "notFound":
      return "#/";
  }
}

export function routeAfterHashChange(current: Route, hash: string): Route {
  const normalizedHash = hash === "" ? "#/" : hash;
  return routeToHash(current) === normalizedHash ? current : parseHash(hash);
}
