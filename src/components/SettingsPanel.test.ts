import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SettingsPanel } from "./SettingsPanel";

describe("given the phone settings screen", () => {
  it("then the word set constructor lives behind a dedicated entry", () => {
    const html = renderToStaticMarkup(
      createElement(SettingsPanel, {
        onBack: () => undefined,
        onOpenConstructor: () => undefined,
      }),
    );

    expect(html).toContain("Настройки");
    expect(html).toContain("Наборы слов");
    expect((html.match(/<button/g) ?? [])).toHaveLength(2);
  });
});
