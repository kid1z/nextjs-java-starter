"use client";

import { useMutation } from "@tanstack/react-query";
import { FormEvent, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { login, register } from "@/lib/api";
import { useSessionStore } from "@/store/session-store";

type Mode = "login" | "register";

export function AuthPanel() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const token = useSessionStore((state) => state.token);
  const setToken = useSessionStore((state) => state.setToken);

  const mutation = useMutation({
    mutationFn: () =>
      mode === "login"
        ? login({ email, password })
        : register({ email, password, name }),
    onSuccess: (data) => setToken(data.token)
  });

  const tokenPreview = useMemo(
    () => (token ? `${token.slice(0, 18)}...` : "No token stored"),
    [token]
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.mutate();
  }

  return (
    <section className="grid gap-4 border border-border p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium">Login</h2>
          <p className="text-sm text-muted-foreground">
            Better Auth is installed for the Next.js app; this form targets the
            Spring Boot JWT API.
          </p>
        </div>
        <div className="flex rounded-md border border-border p-1">
          <Button
            type="button"
            size="sm"
            variant={mode === "login" ? "default" : "ghost"}
            onClick={() => setMode("login")}
          >
            Login
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === "register" ? "default" : "ghost"}
            onClick={() => setMode("register")}
          >
            Register
          </Button>
        </div>
      </div>

      <form className="grid max-w-md gap-3" onSubmit={handleSubmit}>
        {mode === "register" ? (
          <label className="grid gap-1 text-sm">
            Name
            <input
              className="h-10 border border-input bg-background px-3"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
            />
          </label>
        ) : null}
        <label className="grid gap-1 text-sm">
          Email
          <input
            className="h-10 border border-input bg-background px-3"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            type="email"
          />
        </label>
        <label className="grid gap-1 text-sm">
          Password
          <input
            className="h-10 border border-input bg-background px-3"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            type="password"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Submitting" : mode === "login" ? "Login" : "Register"}
          </Button>
          <Button type="button" variant="outline" onClick={() => setToken(null)}>
            Clear token
          </Button>
        </div>
      </form>

      <p className="text-sm text-muted-foreground">{tokenPreview}</p>
      {mutation.error ? (
        <p className="text-sm text-destructive">{mutation.error.message}</p>
      ) : null}
    </section>
  );
}
