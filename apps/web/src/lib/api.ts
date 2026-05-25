import { z } from "zod";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const registerSchema = loginSchema.extend({
  name: z.string().min(2)
});

const authResponseSchema = z.object({
  token: z.string().min(1)
});

export const taskSchema = z.object({
  id: z.number(),
  title: z.string(),
  status: z.enum(["todo", "doing", "done"]),
  createdAt: z.string(),
  updatedAt: z.string()
});

export const taskInputSchema = z.object({
  title: z.string().min(1).max(160),
  status: z.enum(["todo", "doing", "done"])
});

type LoginInput = z.infer<typeof loginSchema>;
type RegisterInput = z.infer<typeof registerSchema>;
export type Task = z.infer<typeof taskSchema>;
export type TaskInput = z.infer<typeof taskInputSchema>;

async function postJson<TInput>(path: string, input: TInput) {
  const response = await fetch(`${apiUrl}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(input)
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return authResponseSchema.parse(await response.json());
}

async function requestJson(path: string, init?: RequestInit) {
  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers
    }
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function login(input: LoginInput) {
  return postJson("/api/auth/login", loginSchema.parse(input));
}

export function register(input: RegisterInput) {
  return postJson("/api/auth/register", registerSchema.parse(input));
}

export async function listTasks() {
  const data = await requestJson("/api/tasks");
  return z.array(taskSchema).parse(data);
}

export async function createTask(input: TaskInput) {
  const data = await requestJson("/api/tasks", {
    method: "POST",
    body: JSON.stringify(taskInputSchema.parse(input))
  });
  return taskSchema.parse(data);
}

export async function updateTask(id: number, input: TaskInput) {
  const data = await requestJson(`/api/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(taskInputSchema.parse(input))
  });
  return taskSchema.parse(data);
}

export function deleteTask(id: number) {
  return requestJson(`/api/tasks/${id}`, {
    method: "DELETE"
  });
}
