import appSource from "./App.tsx?raw";
import { describe, expect, it } from "vitest";

describe("given set selection in App", () => {
  it("then it does not flash a phrase naming the selected set", () => {
    expect(appSource).not.toContain("setNotice(`Выбран");
    expect(appSource).not.toContain("Выбран ${selected.name}");
  });
});
