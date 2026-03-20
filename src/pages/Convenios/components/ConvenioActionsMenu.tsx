import {
  Ellipsis,
  Eye,
  FileText,
  PencilLine,
  Trash2
} from "lucide-react";
import type { Convenio } from "@/api/types";
import { AppLink } from "@/components/AppLink";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { cn } from "@/utils/cn";

export function ConvenioActionsMenu({
  convenio,
  onOpenDetail,
  onDownloadPdf,
  onDelete,
  downloadingPdf = false,
  deleting = false
}: {
  convenio: Convenio;
  onOpenDetail: (convenio: Convenio) => void;
  onDownloadPdf: (convenio: Convenio) => void;
  onDelete: (convenio: Convenio) => void;
  downloadingPdf?: boolean;
  deleting?: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label={`Ações do convênio ${convenio.numero_convenio || convenio.id}`}
          className="border-borderStrong/80"
          size="icon"
          variant="outline"
        >
          <Ellipsis className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[248px]">
        <DropdownMenuItem onClick={() => onOpenDetail(convenio)}>
          <Eye className="h-4 w-4 text-primary" />
          Abrir detalhe
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onDownloadPdf(convenio)}>
          <FileText className="h-4 w-4 text-primary" />
          {downloadingPdf ? "Gerando PDF..." : "Gerar PDF"}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <AppLink to={`/convenios/${convenio.id}/editar`}>
            <PencilLine className="h-4 w-4 text-muted-foreground" />
            Editar convênio
          </AppLink>
        </DropdownMenuItem>
        <DropdownMenuItem
          className={cn("text-destructive hover:bg-destructive/10 focus:bg-destructive/10", deleting && "pointer-events-none opacity-70")}
          onClick={() => onDelete(convenio)}
        >
          <Trash2 className="h-4 w-4" />
          {deleting ? "Excluindo..." : "Excluir"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
