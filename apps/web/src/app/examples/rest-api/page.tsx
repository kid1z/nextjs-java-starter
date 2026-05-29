"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import {
  createTask,
  deleteTask,
  listTasks,
  Task,
  TaskInput,
  updateTask,
} from "@/lib/api";

const statusOptions: TaskInput["status"][] = ["todo", "doing", "done"];

export default function RestApiExamplePage() {
  return (
    <AuthGate>
      <RestApiExample />
    </AuthGate>
  );
}

export function RestApiExample() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<TaskInput["status"]>("todo");
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const tasksQuery = useQuery({
    queryKey: ["tasks"],
    queryFn: listTasks,
  });

  const saveMutation = useMutation({
    mutationFn: (input: TaskInput) =>
      editingTask ? updateTask(editingTask.id, input) : createTask(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setTitle("");
      setStatus("todo");
      setEditingTask(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveMutation.mutate({ title, status });
  }

  function startEdit(task: Task) {
    setEditingTask(task);
    setTitle(task.title);
    setStatus(task.status);
  }

  async function handleLogout() {
    await authClient.signOut();
    queryClient.clear();
  }

  return (
    <main className="mx-auto grid min-h-screen w-full max-w-5xl gap-6 px-6 py-10">
      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-3xl font-semibold">Full REST API Example</h1>
          <Button type="button" variant="outline" onClick={handleLogout}>
            Logout
          </Button>
        </div>
        <p className="max-w-2xl text-sm text-muted-foreground">
          This page calls the Spring Boot `tasks` API with GET, POST, PUT, and
          DELETE. Data is stored in PostgreSQL through MyBatis.
        </p>
      </div>

      <section className="grid gap-4 border border-border p-5">
        <h2 className="text-lg font-medium">
          {editingTask ? `Edit task #${editingTask.id}` : "Create task"}
        </h2>
        <form
          className="grid gap-3 md:grid-cols-[1fr_160px_auto]"
          onSubmit={handleSubmit}
        >
          <input
            className="h-10 border border-input bg-background px-3"
            placeholder="Task title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <select
            className="h-10 border border-input bg-background px-3"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as TaskInput["status"])
            }
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <Button type="submit" disabled={saveMutation.isPending}>
              {editingTask ? "Update" : "Create"}
            </Button>
            {editingTask ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingTask(null)}
              >
                Cancel
              </Button>
            ) : null}
          </div>
        </form>
        {saveMutation.error ? (
          <p className="text-sm text-destructive">
            {saveMutation.error.message}
          </p>
        ) : null}
      </section>

      <section className="grid gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-medium">Tasks</h2>
          <Button
            type="button"
            variant="outline"
            onClick={() => tasksQuery.refetch()}
            disabled={tasksQuery.isFetching}
          >
            Refresh
          </Button>
        </div>

        {tasksQuery.isPending ? (
          <p className="text-sm text-muted-foreground">Loading tasks</p>
        ) : null}
        {tasksQuery.error ? (
          <p className="text-sm text-destructive">{tasksQuery.error.message}</p>
        ) : null}

        <div className="grid gap-2">
          {tasksQuery.data?.map((task) => (
            <article
              className="grid gap-3 border border-border p-4 md:grid-cols-[1fr_auto]"
              key={task.id}
            >
              <div>
                <h3 className="font-medium">{task.title}</h3>
                <p className="text-sm text-muted-foreground">
                  #{task.id} · {task.status}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => startEdit(task)}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => deleteMutation.mutate(task.id)}
                  disabled={deleteMutation.isPending}
                >
                  Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
