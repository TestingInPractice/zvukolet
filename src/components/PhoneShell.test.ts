import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PhoneShell } from "./PhoneShell";

describe("given the phone shell header", () => {
  it("then support and settings actions sit beside the power control", () => {
    const html = renderToStaticMarkup(
      createElement(
        PhoneShell,
        {
          children: createElement("p", null, "content"),
          onPowerClick: () => undefined,
          onSettingsClick: () => undefined,
          onSupportClick: () => undefined,
          poweredOn: true,
        },
      ),
    );

    expect(html).toContain("Телефон");
    expect(html).not.toContain("Азбука в стихах");
    expect(html).not.toContain("Смартфон для маленьких рук");
    expect(html).toContain('aria-label="Поддержать проект"');
    expect(html).toContain('aria-label="Настройки"');
    expect(html).toContain('aria-label="Выключить"');
  });

  it("then settings action stays hidden when no handler is provided", () => {
    const html = renderToStaticMarkup(
      createElement(
        PhoneShell,
        {
          children: createElement("p", null, "content"),
          onPowerClick: () => undefined,
          poweredOn: false,
        },
      ),
    );

    expect(html).not.toContain('aria-label="Настройки"');
    expect(html).toContain('aria-label="Включить"');
  });
});
