import { describe, expect, it } from "vitest";
import { describeMediaKey, resolveMediaUrl, toThumbnailKey } from "./media-url";

describe("given a media key", () => {
  it("then prefixes relative asset paths with the root base", () => {
    expect(resolveMediaUrl("images/а.svg")).toBe("/images/а.svg");
    expect(resolveMediaUrl("audio/letter-а.wav")).toBe("/audio/letter-а.wav");
  });

  it("then prefixes relative asset paths with a configured subpath base", () => {
    expect(resolveMediaUrl("images/а.svg", "/zvukolet/azbuka/")).toBe(
      "/zvukolet/azbuka/images/а.svg",
    );
    expect(resolveMediaUrl("audio/letter-а.wav", "/zvukolet/azbuka")).toBe(
      "/zvukolet/azbuka/audio/letter-а.wav",
    );
  });

  it("then keeps root-relative paths untouched", () => {
    expect(resolveMediaUrl("/images/а.svg", "/zvukolet/azbuka/")).toBe("/images/а.svg");
  });

  it("then keeps data, blob and http URLs untouched", () => {
    expect(resolveMediaUrl("data:image/png;base64,abc")).toBe("data:image/png;base64,abc");
    expect(resolveMediaUrl("blob:https://example.com/id")).toBe("blob:https://example.com/id");
    expect(resolveMediaUrl("https://example.com/image.png")).toBe("https://example.com/image.png");
  });

  it("then trims whitespace and keeps an empty key empty", () => {
    expect(resolveMediaUrl("  images/а.svg  ")).toBe("/images/а.svg");
    expect(resolveMediaUrl("   ")).toBe("");
  });
});

describe("given a media key for debug output", () => {
  it("then summarizes embedded data URLs instead of dumping base64", () => {
    const label = describeMediaKey(`data:audio/wav;base64,${"a".repeat(2048)}`);

    expect(label).toContain("встроенный файл");
    expect(label).not.toContain("aaaaaaaa");
  });

  it("then keeps regular paths readable and truncates very long ones", () => {
    expect(describeMediaKey("audio/letter-а.wav")).toBe("audio/letter-а.wav");
    expect(describeMediaKey("/".repeat(200))).toHaveLength(120);
  });
});

describe("given a generated image key", () => {
  it("then maps it to the thumbnail path", () => {
    expect(toThumbnailKey("images/generated/set-1/01-pineapple.webp")).toBe(
      "images/generated/thumbs/set-1/01-pineapple.webp",
    );
  });

  it("then leaves legacy and external keys unchanged", () => {
    expect(toThumbnailKey("images/а.svg")).toBe("images/а.svg");
    expect(toThumbnailKey("https://example.com/generated/image.png")).toBe(
      "https://example.com/generated/image.png",
    );
    expect(toThumbnailKey("   ")).toBe("");
  });
});
