"use client";

import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

const healthSchema = z.object({
  status: z.string(),
  service: z.string(),
});

async function fetchHealth() {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const response = await fetch(`${baseUrl}/api/health`);

  if (!response.ok) {
    throw new Error("API health check failed");
  }

  return healthSchema.parse(await response.json());
}

export function ApiStatus() {
  const { data, error, isPending } = useQuery({
    queryKey: ["api-health"],
    queryFn: fetchHealth,
    retry: 1,
  });

  return (
    <section className="grid gap-4 border border-border p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium">API status</h2>
          <p className="text-sm text-muted-foreground">
            Zod validates the backend response before rendering.
          </p>
        </div>
        <span className="rounded-md border border-border px-3 py-1 text-sm">
          {isPending ? "Checking" : (data?.status ?? "Offline")}
        </span>
      </div>

      <div className="text-sm text-muted-foreground">
        {error
          ? error.message
          : data
            ? `${data.service} is reachable`
            : "Start the Spring Boot API to complete the health check."}
      </div>
    </section>
  );
}
