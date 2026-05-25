import { NextResponse } from "next/server";
import { z } from "zod";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

const loginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

const loginResponseSchema = z.object({
  token: z.string().min(1)
});

export async function POST(request: Request) {
  const payload = loginRequestSchema.safeParse(await request.json());

  if (!payload.success) {
    return NextResponse.json(
      {
        code: "INVALID_CREDENTIALS",
        message: "Email and password are required."
      },
      { status: 400 }
    );
  }

  const response = await fetch(`${apiUrl}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload.data)
  });

  if (!response.ok) {
    return NextResponse.json(
      {
        code: "INVALID_CREDENTIALS",
        message: "Email or password is incorrect."
      },
      { status: 401 }
    );
  }

  const data = loginResponseSchema.parse(await response.json());

  return NextResponse.json({
    token: data.token,
    user: {
      email: payload.data.email
    }
  });
}
