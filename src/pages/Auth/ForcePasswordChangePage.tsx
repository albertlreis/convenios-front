import { useState } from "react";
import { KeyRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { publishToast } from "@/app/toastBus";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function getErrorMessage(error: unknown) {
  return error && typeof error === "object" && "message" in error
    ? String(error.message)
    : "Não foi possível atualizar a senha.";
}

export function ForcePasswordChangePage() {
  const navigate = useNavigate();
  const { user, changePassword, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    current_password: "",
    password: "",
    password_confirmation: ""
  });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await changePassword(form);
      publishToast({
        title: "Senha atualizada",
        description: "A troca obrigatória foi concluída e o acesso ao sistema foi liberado.",
        variant: "success"
      });
      navigate("/", { replace: true });
    } catch (submissionError) {
      setError(getErrorMessage(submissionError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="theme-admin surface-admin flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-[520px] rounded-2xl border border-border bg-card shadow-elevated">
        <div className="border-b border-border px-6 py-6">
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.08] text-primary">
            <KeyRound className="h-5 w-5" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Troca obrigatória</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">Defina uma nova senha</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {user?.name}, seu primeiro acesso exige troca imediata da senha antes de liberar o restante do sistema.
          </p>
        </div>

        <form className="space-y-5 px-6 py-6" onSubmit={handleSubmit}>
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Senha atual
            </label>
            <Input
              autoComplete="current-password"
              onChange={(event) => setForm((current) => ({ ...current, current_password: event.target.value }))}
              type="password"
              value={form.current_password}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Nova senha
            </label>
            <Input
              autoComplete="new-password"
              minLength={8}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              type="password"
              value={form.password}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Confirmar nova senha
            </label>
            <Input
              autoComplete="new-password"
              minLength={8}
              onChange={(event) => setForm((current) => ({ ...current, password_confirmation: event.target.value }))}
              type="password"
              value={form.password_confirmation}
            />
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <div className="flex flex-wrap justify-between gap-2">
            <Button onClick={() => void logout().then(() => navigate("/login", { replace: true }))} type="button" variant="outline">
              Sair
            </Button>
            <Button disabled={loading} type="submit">
              {loading ? "Atualizando..." : "Atualizar senha"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
