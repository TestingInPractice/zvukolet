import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HomeControls } from "./HomeControls";

const sets = [
  { id: "set-1", name: "Набор №1" },
  { id: "set-2", name: "Набор №2" },
];

describe("given compact home controls", () => {
  it("then set and mode choices share one card with only button inscriptions", () => {
    const html = renderToStaticMarkup(
      createElement(HomeControls, {
        activeSetId: "set-1",
        mode: "alphabet",
        onSelectMode: () => undefined,
        onSelectSet: () => undefined,
        sets,
      }),
    );

    expect(html).toContain('aria-label="Наборы"');
    expect(html).toContain('aria-label="Выбор режима"');
    expect(html).not.toContain(">Набор</p>");
    expect(html).not.toContain(">Режим</p>");
    expect(html).toContain("Набор №1");
    expect(html).toContain("Набор №2");
    expect(html).toContain("Алфавит");
    expect(html).toContain("Стихи");
    expect(html).toContain("Музыка");
    expect(html).not.toContain("Стихотворение");
  });
});
