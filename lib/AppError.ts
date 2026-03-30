/**
 * Project-specific error class.
 * All thrown errors must use AppError instead of raw Error.
 */
export class AppError extends Error {
  public readonly code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = "AppError";
    this.code = code;
  }
}
