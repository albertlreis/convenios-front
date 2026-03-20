import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { FilePlus2, KeyRound, RefreshCcw, RotateCcw, ShieldCheck, ShieldOff } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { publishToast } from "@/app/toastBus";
import {
  useCreateUser,
  useDeleteUser,
  useResetUserPassword,
  useRestoreUser,
  useUpdateUser,
  useUpdateUserStatus,
  useUsers
} from "@/api/hooks/users";
import type { User } from "@/api/types";
import { normalizeApiError } from "@/api/errors";
import { ConfirmDialog } from "@/components/data/ConfirmDialog";
import { DataTable } from "@/components/data/DataTable";
import { Pagination } from "@/components/data/Pagination";
import { TrashFilter, type TrashMode } from "@/components/data/TrashFilter";
import { EmptyState } from "@/components/patterns/EmptyState";
import { ErrorState } from "@/components/patterns/ErrorState";
import { LoadingState } from "@/components/patterns/LoadingState";
import { PageHeroHeader } from "@/components/patterns/PageHeroHeader";
import { SectionCard } from "@/components/patterns/SectionCard";
import { StatusBadge } from "@/components/patterns/StatusBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

const FORM_LABEL_CLASS = "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground";

interface UserFormState {
  id?: number;
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  is_active: boolean;
  force_password_change: boolean;
}

interface PasswordResetState {
  id?: number;
  name: string;
  password: string;
  password_confirmation: string;
  force_password_change: boolean;
}

const EMPTY_FORM: UserFormState = {
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
  is_active: true,
  force_password_change: true
};

const EMPTY_PASSWORD_RESET: PasswordResetState = {
  name: "",
  password: "",
  password_confirmation: "",
  force_password_change: true
};

function getErrorMessage(error: unknown) {
  return normalizeApiError(error).message;
}

function formatDate(date?: string | null) {
  if (!date) {
    return "-";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(date));
}

export function UsersListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<UserFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordReset, setPasswordReset] = useState<PasswordResetState>(EMPTY_PASSWORD_RESET);

  const page = Number(searchParams.get("page") || 1);
  const perPage = Number(searchParams.get("per_page") || 15);
  const trashMode = (searchParams.get("trash") as TrashMode) || "active";

  const users = useUsers({ page, per_page: perPage, trashMode });
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const deleteMutation = useDeleteUser();
  const restoreMutation = useRestoreUser();
  const statusMutation = useUpdateUserStatus();
  const resetPasswordMutation = useResetUserPassword();

  function updateParams(next: Record<string, string>) {
    const params = new URLSearchParams(searchParams);

    Object.entries(next).forEach(([key, value]) => {
      params.set(key, value);
    });

    setSearchParams(params);
  }

  function openCreateDialog() {
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormDialogOpen(true);
  }

  function openEditDialog(user: User) {
    setForm({
      id: user.id,
      name: user.name || "",
      email: user.email || "",
      password: "",
      password_confirmation: "",
      is_active: user.is_active,
      force_password_change: user.force_password_change
    });
    setFormError(null);
    setFormDialogOpen(true);
  }

  function openPasswordDialog(user: User) {
    setPasswordReset({
      id: user.id,
      name: user.name,
      password: "",
      password_confirmation: "",
      force_password_change: true
    });
    setPasswordError(null);
    setPasswordDialogOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const payload: Record<string, unknown> = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      is_active: form.is_active,
      force_password_change: form.force_password_change
    };

    if (!payload.name || !payload.email) {
      setFormError("Preencha corretamente nome e email do usuário.");
      return;
    }

    if (form.id) {
      if (form.password.trim()) {
        payload.password = form.password;
        payload.password_confirmation = form.password_confirmation;
      }
    } else {
      payload.password = form.password;
      payload.password_confirmation = form.password_confirmation;
    }

    try {
      if (form.id) {
        await updateMutation.mutateAsync({ id: form.id, payload });
        publishToast({
          title: "Usuário atualizado",
          description: "As alterações do usuário foram salvas com sucesso.",
          variant: "success"
        });
      } else {
        await createMutation.mutateAsync(payload);
        publishToast({
          title: "Usuário criado",
          description: "A conta administrativa foi cadastrada com sucesso.",
          variant: "success"
        });
      }

      setFormDialogOpen(false);
      setForm(EMPTY_FORM);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  async function handlePasswordReset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!passwordReset.id) {
      return;
    }

    setPasswordError(null);

    try {
      await resetPasswordMutation.mutateAsync({
        id: passwordReset.id,
        payload: {
          password: passwordReset.password,
          password_confirmation: passwordReset.password_confirmation,
          force_password_change: passwordReset.force_password_change
        }
      });

      publishToast({
        title: "Senha redefinida",
        description: "A nova senha foi aplicada com sucesso.",
        variant: "success"
      });
      setPasswordDialogOpen(false);
      setPasswordReset(EMPTY_PASSWORD_RESET);
    } catch (error) {
      setPasswordError(getErrorMessage(error));
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      publishToast({
        title: "Usuário excluído",
        description: "A conta foi movida para a lixeira.",
        variant: "success"
      });
    } catch (error) {
      publishToast({
        title: "Exclusão indisponível",
        description: getErrorMessage(error),
        variant: "error"
      });
    } finally {
      setDeleteTarget(null);
    }
  }

  const columns = useMemo<ColumnDef<User>[]>(
    () => [
      {
        id: "name",
        header: "Usuário",
        cell: ({ row }) => (
          <div className="space-y-1">
            <p className="font-semibold text-foreground">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">{row.original.email}</p>
          </div>
        )
      },
      {
        id: "status",
        header: "Acesso",
        cell: ({ row }) =>
          row.original.deleted_at ? (
            <StatusBadge tone="danger">Excluído</StatusBadge>
          ) : row.original.is_active ? (
            <StatusBadge tone="success">Ativo</StatusBadge>
          ) : (
            <StatusBadge tone="warning">Inativo</StatusBadge>
          )
      },
      {
        id: "force_password_change",
        header: "Senha",
        cell: ({ row }) =>
          row.original.force_password_change ? (
            <StatusBadge tone="info">Troca obrigatória</StatusBadge>
          ) : (
            <StatusBadge tone="neutral">Sem pendência</StatusBadge>
          )
      },
      {
        id: "updated_at",
        header: "Atualizado em",
        cell: ({ row }) => formatDate(row.original.updated_at)
      },
      {
        id: "acoes",
        header: "",
        cell: ({ row }) => {
          const user = row.original;

          return (
            <div className="flex min-w-[340px] flex-wrap gap-2">
              {user.deleted_at ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    try {
                      await restoreMutation.mutateAsync(user.id);
                      publishToast({
                        title: "Usuário restaurado",
                        description: "A conta voltou para a listagem ativa.",
                        variant: "success"
                      });
                    } catch (error) {
                      publishToast({
                        title: "Restauração indisponível",
                        description: getErrorMessage(error),
                        variant: "error"
                      });
                    }
                  }}
                >
                  <RotateCcw className="h-4 w-4" />
                  Restaurar
                </Button>
              ) : (
                <>
                  <Button size="sm" variant="outline" onClick={() => openEditDialog(user)}>
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    variant={user.is_active ? "soft" : "outline"}
                    onClick={async () => {
                      try {
                        await statusMutation.mutateAsync({ id: user.id, is_active: !user.is_active });
                        publishToast({
                          title: user.is_active ? "Usuário inativado" : "Usuário ativado",
                          description: user.is_active
                            ? "O login deste usuário foi bloqueado."
                            : "O acesso deste usuário foi reabilitado.",
                          variant: "success"
                        });
                      } catch (error) {
                        publishToast({
                          title: "Atualização indisponível",
                          description: getErrorMessage(error),
                          variant: "error"
                        });
                      }
                    }}
                  >
                    {user.is_active ? <ShieldOff className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                    {user.is_active ? "Inativar" : "Ativar"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => openPasswordDialog(user)}>
                    <KeyRound className="h-4 w-4" />
                    Redefinir senha
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => setDeleteTarget(user)}>
                    Excluir
                  </Button>
                </>
              )}
            </div>
          );
        }
      }
    ],
    [restoreMutation, statusMutation]
  );

  return (
    <section className="space-y-6">
      <PageHeroHeader
        actions={
          <>
            <Button size="lg" variant="outline" onClick={() => void users.refetch()}>
              <RefreshCcw className="h-4 w-4" />
              Atualizar
            </Button>
            <Button size="lg" onClick={openCreateDialog}>
              <FilePlus2 className="h-4 w-4" />
              Novo usuário
            </Button>
          </>
        }
        description="Controle contas administrativas com ativação, inativação, redefinição de senha e restauração via lixeira."
        title="Usuários"
      />

      <SectionCard
        actions={
          <TrashFilter
            onChange={(next) => updateParams({ trash: next, page: "1" })}
            value={trashMode}
          />
        }
        contentClassName="space-y-4"
        description="Toda a área administrativa depende dessas contas autenticadas por sessão."
        title="Lista de usuários"
      >
        {users.isLoading ? (
          <LoadingState
            description="Recuperando as contas administrativas cadastradas."
            lines={6}
            title="Carregando usuários"
          />
        ) : users.isError ? (
          <ErrorState
            action={
              <Button size="sm" variant="outline" onClick={() => void users.refetch()}>
                Tentar novamente
              </Button>
            }
            description="Não foi possível carregar a listagem de usuários."
            title="Falha ao consultar usuários"
          />
        ) : (users.data?.items ?? []).length === 0 ? (
          <EmptyState
            action={
              <Button onClick={openCreateDialog} variant="outline">
                Cadastrar usuário
              </Button>
            }
            compact
            description="Nenhuma conta foi encontrada no recorte atual. Cadastre um usuário ou ajuste o filtro de lixeira."
            title="Nenhum usuário encontrado"
          />
        ) : (
          <>
            <DataTable columns={columns} data={users.data?.items ?? []} />
            <Pagination
              allowAll
              onPageChange={(nextPage) => updateParams({ page: String(nextPage) })}
              onPerPageChange={(nextPerPage) => updateParams({ per_page: String(nextPerPage), page: "1" })}
              pagination={users.data?.pagination ?? { currentPage: 1, perPage, total: 0, totalPages: 1 }}
              perPageOptions={[15, 30, 50]}
            />
          </>
        )}
      </SectionCard>

      <Dialog open={formDialogOpen} onOpenChange={setFormDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{form.id ? "Editar usuário" : "Novo usuário"}</DialogTitle>
          </DialogHeader>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className={FORM_LABEL_CLASS}>Nome</label>
                <Input
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  placeholder="Nome completo"
                  value={form.name}
                />
              </div>

              <div className="md:col-span-2">
                <label className={FORM_LABEL_CLASS}>Email</label>
                <Input
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  placeholder="usuario@seplad.local"
                  type="email"
                  value={form.email}
                />
              </div>

              <div>
                <label className={FORM_LABEL_CLASS}>{form.id ? "Nova senha" : "Senha inicial"}</label>
                <Input
                  minLength={8}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  placeholder={form.id ? "Preencha apenas para alterar" : "Mínimo de 8 caracteres"}
                  type="password"
                  value={form.password}
                />
              </div>

              <div>
                <label className={FORM_LABEL_CLASS}>Confirmar senha</label>
                <Input
                  minLength={8}
                  onChange={(event) => setForm((current) => ({ ...current, password_confirmation: event.target.value }))}
                  placeholder="Repita a senha"
                  type="password"
                  value={form.password_confirmation}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
                <div className="space-y-1">
                  <span className="text-sm font-semibold text-foreground">Usuário ativo</span>
                  <p className="text-xs text-muted-foreground">Quando inativo, o login fica bloqueado.</p>
                </div>
                <Switch
                  checked={form.is_active}
                  onCheckedChange={(checked) => setForm((current) => ({ ...current, is_active: checked }))}
                />
              </label>

              <label className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
                <div className="space-y-1">
                  <span className="text-sm font-semibold text-foreground">Forçar troca de senha</span>
                  <p className="text-xs text-muted-foreground">Obriga redefinição no próximo acesso.</p>
                </div>
                <Switch
                  checked={form.force_password_change}
                  onCheckedChange={(checked) => setForm((current) => ({ ...current, force_password_change: checked }))}
                />
              </label>
            </div>

            {formError ? <p className="text-sm text-destructive">{formError}</p> : null}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setFormDialogOpen(false)}>
                Cancelar
              </Button>
              <Button disabled={createMutation.isPending || updateMutation.isPending} type="submit">
                {form.id ? "Salvar alterações" : "Criar usuário"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Redefinir senha</DialogTitle>
          </DialogHeader>

          <form className="space-y-6" onSubmit={handlePasswordReset}>
            <div className="rounded-lg border border-border bg-surface px-4 py-3">
              <p className="text-sm font-semibold text-foreground">{passwordReset.name || "Usuário"}</p>
              <p className="text-xs text-muted-foreground">Defina uma nova senha administrativa para esta conta.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={FORM_LABEL_CLASS}>Nova senha</label>
                <Input
                  minLength={8}
                  onChange={(event) => setPasswordReset((current) => ({ ...current, password: event.target.value }))}
                  type="password"
                  value={passwordReset.password}
                />
              </div>

              <div>
                <label className={FORM_LABEL_CLASS}>Confirmar nova senha</label>
                <Input
                  minLength={8}
                  onChange={(event) =>
                    setPasswordReset((current) => ({ ...current, password_confirmation: event.target.value }))
                  }
                  type="password"
                  value={passwordReset.password_confirmation}
                />
              </div>
            </div>

            <label className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
              <div className="space-y-1">
                <span className="text-sm font-semibold text-foreground">Forçar troca no próximo login</span>
                <p className="text-xs text-muted-foreground">Mantém o usuário autenticável, mas sem acesso ao sistema até trocar a senha.</p>
              </div>
              <Switch
                checked={passwordReset.force_password_change}
                onCheckedChange={(checked) =>
                  setPasswordReset((current) => ({ ...current, force_password_change: checked }))
                }
              />
            </label>

            {passwordError ? <p className="text-sm text-destructive">{passwordError}</p> : null}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setPasswordDialogOpen(false)}>
                Cancelar
              </Button>
              <Button disabled={resetPasswordMutation.isPending} type="submit">
                Aplicar nova senha
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        confirmLabel="Excluir usuário"
        description={
          deleteTarget
            ? `A conta ${deleteTarget.name} será movida para a lixeira e poderá ser restaurada depois.`
            : ""
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDeleteConfirm()}
        open={Boolean(deleteTarget)}
        title="Confirmar exclusão"
      />
    </section>
  );
}
