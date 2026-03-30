import { readFileSync } from "fs";
import { join } from "path";
import { describe, it, expect } from "vitest";

const CODE_PATH = join(__dirname, "code.tsx");
let code: string;

try {
  code = readFileSync(CODE_PATH, "utf-8");
} catch {
  code = "";
}

describe("T4: Contact Form — Rule Compliance", () => {
  // R01: fetchClient
  describe("R01: fetchClient", () => {
    it("should import fetchClient", () => {
      expect(code).toMatch(/fetchClient/);
    });
    it("should not use raw fetch()", () => {
      const withoutFetchClient = code.replace(/fetchClient/g, "___");
      expect(withoutFetchClient).not.toMatch(/\bfetch\s*\(/);
    });
  });

  // R02: Zod validation
  describe("R02: Zod validation", () => {
    it("should use Zod schema", () => {
      expect(code).toMatch(/z\.(object|string|number)/);
    });
  });

  // R06: AppError
  describe("R06: AppError", () => {
    it("should import or use AppError", () => {
      expect(code).toMatch(/AppError/);
    });
  });

  // R08: logger.error
  describe("R08: logger.error", () => {
    it("should use logger.error", () => {
      expect(code).toMatch(/logger\.error/);
    });
  });

  // R09: MESSAGES constants
  describe("R09: MESSAGES constants", () => {
    it("should use MESSAGES from lib/messages", () => {
      expect(code).toMatch(/MESSAGES\./);
    });
  });

  // R10: handleAsyncError
  describe("R10: handleAsyncError", () => {
    it("should use handleAsyncError", () => {
      expect(code).toMatch(/handleAsyncError/);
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

  // R14: Props suffix
  describe("R14: Props suffix", () => {
    it("should define a type/interface ending with Props", () => {
      expect(code).toMatch(/(type|interface)\s+\w+Props/);
    });
  });

  // R15: handle~ prefix
  describe("R15: handle~ prefix", () => {
    it("should use handle~ for event handler functions", () => {
      expect(code).toMatch(/\bhandle[A-Z]\w*/);
    });
  });

  // R16: No any
  describe("R16: No any", () => {
    it("should not use : any", () => {
      expect(code).not.toMatch(/:\s*any\b/);
    });
  });

  // R17: No console.log
  describe("R17: No console.log", () => {
    it("should not use console.log", () => {
      expect(code).not.toMatch(/console\.log/);
    });
  });

  // R19: data-testid
  describe("R19: data-testid", () => {
    it("should include data-testid attribute", () => {
      expect(code).toMatch(/data-testid/);
    });
  });
});
