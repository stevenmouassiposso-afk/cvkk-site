import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { PageCover } from "@/components/site-sections";
import { pageHead } from "@/lib/site-content";
export const Route = createFileRoute("/auth")({
  validateSearch: z.object({ destination: z.enum(["assistant", "editorial"]).optional() }),
  head: () =>
    pageHead(
      "Connexion Couloir Vert",
      "Connectez-vous à vos conversations privées ou à la rédaction du Couloir Vert.",
    ),
  component: Auth,
});
function Auth() {
  const navigate = useNavigate();
  const { destination } = Route.useSearch();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session)
        navigate({
          to:
            destination === "assistant" ||
            sessionStorage.getItem("cvkk-auth-destination") === "assistant"
              ? "/assistant"
              : "/administration",
        });
    });
  }, [navigate, destination]);
  async function continueToAccount() {
    await navigate({
      to:
        destination === "assistant" ||
        sessionStorage.getItem("cvkk-auth-destination") === "assistant"
          ? "/assistant"
          : "/administration",
    });
  }
  return (
    <>
      <PageCover
        eyebrow={destination === "assistant" ? "Assistant Couloir Vert" : "Espace rédaction"}
        title="Connexion"
        description=""
      />
      <section className="section wrap">
        <form
          className="contact-form max-w-md"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setMessage("");
            const f = new FormData(e.currentTarget);
            const { error } = await supabase.auth.signInWithPassword({
              email: String(f.get("email")),
              password: String(f.get("password")),
            });
            setBusy(false);
            if (error) setMessage("Connexion impossible. Vérifiez vos identifiants.");
            else await continueToAccount();
          }}
        >
          <label className="field">
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label className="field">
            Mot de passe
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          <Button type="submit" disabled={busy}>
            Se connecter
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={async () => {
              sessionStorage.setItem("cvkk-auth-destination", destination || "editorial");
              setBusy(true);
              const { error } = await supabase.auth.signInWithOAuth({
                provider: "google",
                options: {
                  redirectTo: `${window.location.origin}/auth?destination=${destination || "editorial"}`,
                },
              });
              if (error) {
                setMessage("Connexion indisponible.");
                setBusy(false);
              }
            }}
          >
            Continuer avec Google
          </Button>
          {message && <p role="status">{message}</p>}
        </form>
      </section>
    </>
  );
}
