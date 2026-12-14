import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ensureIndexes } from "@/lib/db";

export class ApiError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Same response envelope the frontend already expects:
// { success: true, message, data, meta? } / { success: false, message }
export function sendSuccess<T>(
  data: T,
  message = "OK",
  statusCode = 200,
  meta?: { page: number; limit: number; total: number; totalPages: number }
) {
  return NextResponse.json(
    { success: true, message, data, ...(meta && { meta }) },
    { status: statusCode }
  );
}

function errorResponse(err: unknown) {
  let status = 500;
  let message = "Internal server error";

  if (err instanceof ApiError) {
    status = err.statusCode;
    message = err.message;
  } else if (err instanceof ZodError) {
    status = 400;
    message = err.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join(", ");
  } else if ((err as { code?: number })?.code === 11000) {
    status = 409;
    message = "Duplicate record";
  }

  if (status === 500) {
    console.error(err);
    if (process.env.NODE_ENV !== "production" && err instanceof Error) message = err.message;
  }

  return NextResponse.json({ success: false, message }, { status });
}

// Wraps a route handler: ensures DB indexes, then converts the old Express
// errorHandler behavior (ApiError / ZodError / duplicate-key) into JSON.
export async function apiHandler(fn: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    await ensureIndexes();
    return await fn();
  } catch (err) {
    return errorResponse(err);
  }
}
