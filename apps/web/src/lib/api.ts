import { z } from "zod";
import { del, get, post, put } from "@/lib/https-client";

export const taskSchema = z.object({
  id: z.number(),
  title: z.string(),
  status: z.enum(["todo", "doing", "done"]),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const taskInputSchema = z.object({
  title: z.string().min(1).max(160),
  status: z.enum(["todo", "doing", "done"]),
});

export type Task = z.infer<typeof taskSchema>;
export type TaskInput = z.infer<typeof taskInputSchema>;

export async function listTasks() {
  const data = await get("/api/tasks");
  return z.array(taskSchema).parse(data);
}

export async function createTask(input: TaskInput) {
  const data = await post("/api/tasks", taskInputSchema.parse(input));
  return taskSchema.parse(data);
}

export async function updateTask(id: number, input: TaskInput) {
  const data = await put(`/api/tasks/${id}`, taskInputSchema.parse(input));
  return taskSchema.parse(data);
}

export function deleteTask(id: number) {
  return del(`/api/tasks/${id}`);
}
