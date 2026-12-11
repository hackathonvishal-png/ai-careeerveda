import {describe, it, expect} from "@jest/globals";
import {existsSync} from "node:fs";
import path from "node:path";

import {BRAND_LOGO_URL, BRAND_ICON_URL, BRAND_FAVICON_URL} from "../../../src/config/brand";

describe("brand asset URLs", () => {
  it("serves the current navbar and footer wordmark from ImageKit over HTTPS", () => {
    expect(BRAND_LOGO_URL).toMatch(/^https:\/\/ik\.imagekit\.io\//);
  });

  it("ships the icon as a local SVG", () => {
    expect(BRAND_ICON_URL).toMatch(/^\/brand\/.+\.svg$/);
    expect(existsSync(path.join("public", BRAND_ICON_URL))).toBe(true);
  });

  it("serves the favicon from ImageKit with a cache-buster so a replaced logo cannot go stale", () => {
    expect(BRAND_FAVICON_URL).toMatch(/^https:\/\/ik\.imagekit\.io\//);
    expect(BRAND_FAVICON_URL).toContain("updatedAt=");
  });
});
