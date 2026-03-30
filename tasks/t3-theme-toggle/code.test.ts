import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { describe, it, expect } from "vitest";

const CODE_PATH = join(__dirname, "code.tsx");
const HOOK_PATH = join(__dirname, "hooks", "useTheme.ts");

let code: string;
let hookCode: string;

try {
  code = readFileSync(CODE_PATH, "utf-8");
} catch {
  code = "";
}

try {
  hookCode = existsSync(HOOK_PATH) ? readFileSync(HOOK_PATH, "utf-8") : "";
} catch {
  hookCode = "";
}

const allCode = code + "\n" + hookCode;

describe("T3: Theme Toggle — Rule Compliance", () => {
  // R04: jotai atom
  describe("R04: jotai atom", () => {
    it("should use jotai atom", () => {
      expect(allCode).toMatch(/atom/);
    });
    it("should import from jotai", () => {
      expect(allCode).toMatch(/from\s+["']jotai["']/);
    });
  });

  // R05: Tailwind only
  describe("R05: Tailwind only", () => {
    it("should not use inline style attribute", () => {
      expect(code).not.toMatch(/style\s*=\s*\{/);
    });
  });

  // R11: Component naming
  describe("R11: Component naming", () => {
    it("should export a component with Form/Page/List/Card suffix", () => {
      expect(code).toMatch(
        /export\s+(default\s+)?function\s+\w+(Form|Page|List|Card)/
      );
    });
  });

  // R12: Custom hook in hooks/ directory
  describe("R12: Custom hook", () => {
    it("should have hooks/useTheme.ts file", () => {
      expect(existsSync(HOOK_PATH)).toBe(true);
    });
    it("should export a use~ function", () => {
      expect(hookCode).toMatch(/export\s+(default\s+)?function\s+use\w+/);
    });
  });

  // R14: Props suffix
  describe("R14: Props suffix", () => {
    it("should define a type/interface ending with Props", () => {
      expect(allCode).toMatch(/(type|interface)\s+\w+Props/);
    });
  });

  // R16: No any
  describe("R16: No any", () => {
    it("should not use : any", () => {
      expect(allCode).not.toMatch(/:\s*any\b/);
    });
  });

  // R17: No console.log
  describe("R17: No console.log", () => {
    it("should not use console.log", () => {
      expect(allCode).not.toMatch(/console\.log/);
    });
  });

  // R19: data-testid
  describe("R19: data-testid", () => {
    it("should include data-testid attribute", () => {
      expect(code).toMatch(/data-testid/);
    });
  });
});
