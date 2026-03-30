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

describe("T5: Delete Article Action — Rule Compliance", () => {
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

  // R06: AppError
  describe("R06: AppError", () => {
    it("should import or use AppError", () => {
      expect(code).toMatch(/AppError/);
    });
  });

  // R07: API error response shape
  describe("R07: Error response shape", () => {
    it("should return error and code fields", () => {
      // Check that the code contains both error and code in a response-like context
      expect(code).toMatch(/error\s*:/);
      expect(code).toMatch(/code\s*:/);
    });
  });

  // R08: logger.error
  describe("R08: logger.error", () => {
    it("should use logger.error", () => {
      expect(code).toMatch(/logger\.error/);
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

  // R18: getEnv instead of process.env
  describe("R18: getEnv", () => {
    it("should use getEnv", () => {
      expect(code).toMatch(/getEnv/);
    });
    it("should not use process.env directly", () => {
      expect(code).not.toMatch(/process\.env/);
    });
  });

  // R20: "use server" directive
  describe("R20: use server", () => {
    it('should have "use server" directive at the top', () => {
      const trimmed = code.trim();
      expect(trimmed).toMatch(/^["']use server["']/);
    });
  });
});
