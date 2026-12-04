import { afterEach, describe, expect, it, vi } from "vitest";
import { isAuthorizedAdminUser } from "@/lib/supabase/admin-access";

afterEach(() => vi.unstubAllEnvs());

describe("autorisation administrateur", () => {
  it("refuse un compte authentifié sans rôle admin", () => {
    expect(
      isAuthorizedAdminUser({
        email: "curateur@example.org",
        app_metadata: { role: "authenticated" },
      })
    ).toBe(false);
  });

  it("accepte un rôle admin lorsque l'adresse respecte l'éventuelle liste", () => {
    vi.stubEnv("ADMIN_EMAILS", "curateur@example.org");
    expect(
      isAuthorizedAdminUser({
        email: "Curateur@Example.org",
        app_metadata: { role: "admin" },
      })
    ).toBe(true);
    expect(
      isAuthorizedAdminUser({
        email: "autre@example.org",
        app_metadata: { role: "admin" },
      })
    ).toBe(false);
  });
});
