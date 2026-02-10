export function isDateVigenteHoje(inicio?: string | null, fim?: string | null): boolean {
  if (!inicio || !fim) {
    return false;
  }
  const hoje = new Date();
  const ini = new Date(`${inicio}T00:00:00`);
  const end = new Date(`${fim}T23:59:59`);
  return ini <= hoje && hoje <= end;
}

export function formatDatePt(value?: string | null): string {
  if (!value) {
    return "-";
  }
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("pt-BR").format(date);
}