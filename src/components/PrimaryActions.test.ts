import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PrimaryActions } from "./PrimaryActions";

describe("given the primary home actions", () => {
  it("then only three child-facing actions are offered", () => {
    const html = renderToStaticMarkup(
      createElement(PrimaryActions, {
        onOpenLetters: () => undefined,
        onOpenSounds: () => undefined,
        onOpenWarmup: () => undefined,
      }),
    );

    expect((html.match(/<button/g) ?? [])).toHaveLength(3);
    expect(html).toContain("Разминка для язычка");
    expect(html).toContain("Как произносить буквы");
    expect(html).toContain("Показать буквы");
    expect(html).not.toContain("Наборы слов");
    expect(html).not.toContain("Поддержать проект");
  });
});
