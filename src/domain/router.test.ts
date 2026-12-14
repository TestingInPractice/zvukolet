import { describe, expect, it } from "vitest";
import { parseHash, routeAfterHashChange, routeToHash, type Route } from "./router";

describe("given hash routes", () => {
  it("then parses the phone route", () => {
    expect(parseHash("#/phone")).toEqual({ name: "phone" });
  });

  it("then parses letter view and editor routes", () => {
    expect(parseHash("#/view/%D1%91")).toEqual({ name: "view", letterId: "ё" });
    expect(parseHash("#/constructor/%D0%B6")).toEqual({ name: "editor", letterId: "ж" });
  });

  it("then parses sound and exercises routes", () => {
    expect(parseHash("#/sound/%D1%88")).toEqual({ name: "sound", letterId: "ш" });
    expect(parseHash("#/exercises")).toEqual({ name: "exercises" });
    expect(parseHash("#/sounds")).toEqual({ name: "sounds" });
  });

  it("then rejects an unknown letter in the sound route", () => {
    expect(parseHash("#/sound/zz")).toEqual({ name: "notFound" });
  });

  it("then treats empty hash as off and unknown hash as notFound", () => {
    expect(parseHash("")).toEqual({ name: "off" });
    expect(parseHash("#/wat")).toEqual({ name: "notFound" });
  });

  it("then round-trips every route", () => {
    const routes = [
      { name: "off" },
      { name: "phone" },
      { name: "view", letterId: "ё" },
      { name: "sound", letterId: "ё" },
      { name: "sounds" },
      { name: "exercises" },
      { name: "constructor" },
      { name: "editor", letterId: "ж" },
    ] as const;

    for (const route of routes) {
      expect(parseHash(routeToHash(route))).toEqual(route);
    }
  });

  it("then keeps route identity when a hashchange repeats the current route", () => {
    // given
    const route: Route = { name: "view", letterId: "ё" };

    // when
    const next = routeAfterHashChange(route, routeToHash(route));

    // then
    expect(next).toBe(route);
  });

  it("then parses a new route when the hash changes", () => {
    // given
    const route: Route = { name: "phone" };

    // when
    const next = routeAfterHashChange(route, "#/view/%D0%B0");

    // then
    expect(next).toEqual({ name: "view", letterId: "а" });
  });
});
