"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export default function SocialCallbackPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) {
      return;
    }

    if (session) {
      toast.success("Login successful", {
        description: "Your session is ready.",
      });
      router.replace("/");
      return;
    }

    toast.error("Google Sign-In failed", {
      description: "Unable to create a Better Auth session.",
    });
    router.replace("/auth/login");
  }, [isPending, router, session]);

  return (
    <main className="flex min-h-screen items-center justify-center px-6 text-sm text-muted-foreground">
      Finishing sign in
    </main>
  );
}
