import { AuthGate } from "@/components/auth/auth-gate";
import { RestApiExample } from "./examples/rest-api/page";

export default function HomePage() {
  return (
    <AuthGate>
      <RestApiExample />
    </AuthGate>
  );
}
