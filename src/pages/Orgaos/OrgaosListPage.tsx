import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { FilePlus2, RefreshCcw, RotateCcw } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { publishToast } from "@/app/toastBus";
import { useCreateOrgao, useDeleteOrgao, useOrgaos, useRestoreOrgao, useUpdateOrgao } from "@/api/hooks/orgaos";
import type { Orgao } from "@/api/types";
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

const FORM_LABEL_CLASS = "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground";

const EMPTY_FORM = {
  id: undefined as number | undefined,
  sigla: "",
  nome: "",
  codigo_sigplan: ""
};

function getErrorMessage(error: unknown) {
  return error && typeof error === "object" && "message" in error
    ? String(error.message)
    : "Não foi possível concluir a operação.";
}

export function OrgaosListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteTarget, setDeleteTarget] = useState<Orgao | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const page = Number(searchParams.get("page") || 1);
  const perPage = Number(searchParams.get("per_page") || 15);
  const trashMode = (searchParams.get("trash") as TrashMode) || "active";

  const orgaos = useOrgaos({ page, per_page: perPage, trashMode });
  const createMutation = useCreateOrgao();
  const updateMutation = useUpdateOrgao();
  const deleteMutation = useDeleteOrgao();
  const restoreMutation = useRestoreOrgao();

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
    setDialogOpen(true);
  }

  function openEditDialog(orgao: Orgao) {
    setForm({
      id: orgao.id,
      sigla: orgao.sigla || "",
      nome: orgao.nome || "",
      codigo_sigplan: orgao.codigo_sigplan ? String(orgao.codigo_sigplan) : ""
    });
    setFormError(null);
    setDialogOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const sigla = form.sigla.trim().toUpperCase();
    const nome = form.nome.trim();

    if (!sigla || !nome) {
      setFormError("Preencha corretamente a sigla e o nome do órgão.");
      return;
    }

    const payload = {
      sigla,
      nome,
      codigo_sigplan: form.codigo_sigplan.trim() ? Number(form.codigo_sigplan.trim()) : null
    };

    try {
      if (form.id) {
        await updateMutation.mutateAsync({ id: form.id, payload });
        publishToast({
          title: "Órgão atualizado",
          description: "As alterações do órgão foram salvas com sucesso.",
          variant: "success"
        });
      } else {
        await createMutation.mutateAsync(payload);
        publishToast({
          title: "Órgão criado",
          description: "O novo órgão foi cadastrado com sucesso.",
          variant: "success"
        });
      }

      setDialogOpen(false);
      setForm(EMPTY_FORM);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      publishToast({
        title: "Órgão excluído",
        description: "O órgão foi marcado como excluído com sucesso.",
        variant: "success"
      });
      setDeleteTarget(null);
    } catch (error) {
      publishToast({
        title: "Exclusão bloqueada",
        description: getErrorMessage(error),
        variant: "error"
      });
      setDeleteTarget(null);
    }
  }

  const columns: ColumnDef<Orgao>[] = [
    {
      id: "sigla",
      header: "Sigla",
      cell: ({ row }) => <span className="font-semibold text-foreground">{row.original.sigla || "-"}</span>
    },
    {
      id: "nome",
      header: "Nome",
      cell: ({ row }) => row.original.nome || "-"
    },
    {
      id: "codigo_sigplan",
      header: "Código Sigplan",
      cell: ({ row }) => row.original.codigo_sigplan || "-"
    },
    {
      id: "vinculos",
      header: "Convênios vinculados",
      cell: ({ row }) => row.original.convenios_vinculados_count ?? 0
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) =>
        row.original.deleted_at ? (
          <StatusBadge tone="danger">Excluído</StatusBadge>
        ) : (
          <StatusBadge tone="success">Ativo</StatusBadge>
        )
    },
    {
      id: "acoes",
      header: "",
      cell: ({ row }) => {
        const orgao = row.original;
        const exclusaoBloqueada = orgao.pode_excluir === false;

        return (
          <div className="flex min-w-[240px] flex-wrap gap-2">
            {orgao.deleted_at ? (
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  try {
                    await restoreMutation.mutateAsync(orgao.id);
                    publishToast({
                      title: "Órgão restaurado",
                      description: "O órgão voltou para a listagem ativa.",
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
                <Button size="sm" variant="outline" onClick={() => openEditDialog(orgao)}>
                  Editar
                </Button>
                <Button
                  size="sm"
                  variant={exclusaoBloqueada ? "secondary" : "outline"}
                  onClick={async () => {
                    if (exclusaoBloqueada) {
                      publishToast({
                        title: "Exclusão bloqueada",
                        description: "Este órgão possui convênios vinculados e não pode ser excluído.",
                        variant: "error"
                      });
                      return;
                    }

                    setDeleteTarget(orgao);
                  }}
                >
                  {exclusaoBloqueada ? "Excluir bloqueado" : "Excluir"}
                </Button>
              </>
            )}
          </div>
        );
      }
    }
  ];

  return (
    <section className="space-y-6">
      <PageHeroHeader
        actions={
          <>
            <Button size="lg" variant="outline" onClick={() => void orgaos.refetch()}>
              <RefreshCcw className="h-4 w-4" />
              Atualizar
            </Button>
            <Button size="lg" onClick={openCreateDialog}>
              <FilePlus2 className="h-4 w-4" />
              Novo órgão
            </Button>
          </>
        }
        description="Cadastro administrativo de órgãos com criação, edição, restauração e bloqueio de exclusão quando houver convênios vinculados."
        title="Órgãos"
      />

      <SectionCard
        actions={
          <TrashFilter
            onChange={(next) => {
              updateParams({ trash: next, page: "1" });
            }}
            value={trashMode}
          />
        }
        contentClassName="space-y-4"
        description="Gerencie a base de órgãos preservando a restrição de negócio para vínculos com convênios."
        title="Lista de órgãos"
      >
        {orgaos.isLoading ? (
          <LoadingState
            description="Recuperando os órgãos cadastrados na base."
            lines={6}
            title="Carregando órgãos"
          />
        ) : orgaos.isError ? (
          <ErrorState
            action={
              <Button size="sm" variant="outline" onClick={() => void orgaos.refetch()}>
                Tentar novamente
              </Button>
            }
            description="Não foi possível carregar a listagem de órgãos."
            title="Falha ao consultar órgãos"
          />
        ) : (orgaos.data?.items ?? []).length === 0 ? (
          <EmptyState
            action={
              <Button onClick={openCreateDialog} variant="outline">
                Cadastrar órgão
              </Button>
            }
            compact
            description="Nenhum órgão foi encontrado no recorte atual. Cadastre um novo órgão ou ajuste o filtro de lixeira."
            title="Nenhum órgão encontrado"
          />
        ) : (
          <>
            <DataTable columns={columns} data={orgaos.data?.items ?? []} />
            <Pagination
              allowAll
              onPageChange={(nextPage) => updateParams({ page: String(nextPage) })}
              onPerPageChange={(nextPerPage) => updateParams({ per_page: String(nextPerPage), page: "1" })}
              pagination={orgaos.data?.pagination ?? { currentPage: 1, perPage, total: 0, totalPages: 1 }}
              perPageOptions={[15, 30, 50]}
            />
          </>
        )}
      </SectionCard>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{form.id ? "Editar órgão" : "Novo órgão"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-5">
            <p className="text-sm leading-6 text-muted-foreground">
              Preencha os campos abaixo para manter a base de órgãos consistente com os convênios vinculados.
            </p>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="grid gap-4 md:grid-cols-[220px_220px_minmax(0,1fr)]">
                <div>
                  <label className={FORM_LABEL_CLASS}>Sigla</label>
                  <Input
                    maxLength={20}
                    onChange={(event) => setForm((current) => ({ ...current, sigla: event.target.value }))}
                    placeholder="Ex.: SEPLAD"
                    value={form.sigla}
                  />
                </div>

                <div>
                  <label className={FORM_LABEL_CLASS}>Código Sigplan</label>
                  <Input
                    inputMode="numeric"
                    onChange={(event) => setForm((current) => ({ ...current, codigo_sigplan: event.target.value }))}
                    placeholder="Ex.: 1201"
                    value={form.codigo_sigplan}
                  />
                </div>

                <div className="md:col-span-3">
                  <label className={FORM_LABEL_CLASS}>Nome do órgão</label>
                  <Input
                    maxLength={255}
                    onChange={(event) => setForm((current) => ({ ...current, nome: event.target.value }))}
                    placeholder="Informe o nome completo do órgão"
                    value={form.nome}
                  />
                </div>
              </div>

              {formError ? (
                <div className="rounded-md border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                  {formError}
                </div>
              ) : null}

              <div className="flex flex-wrap justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  disabled={createMutation.isPending || updateMutation.isPending}
                  type="submit"
                >
                  {form.id ? "Salvar alterações" : "Cadastrar órgão"}
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        confirmLabel="Excluir órgão"
        description="O órgão será marcado como excluído. A operação só é permitida quando não houver convênios vinculados."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          void handleDeleteConfirm();
        }}
        open={deleteTarget !== null}
        title="Excluir órgão"
      />
    </section>
  );
}
