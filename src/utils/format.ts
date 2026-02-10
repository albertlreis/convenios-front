export const moneyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

export const numberFormatter = new Intl.NumberFormat("pt-BR");

export function formatMoney(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") {
    return moneyFormatter.format(0);
  }
  const parsed = Number(value);
  return moneyFormatter.format(Number.isFinite(parsed) ? parsed : 0);
}

export function formatInteger(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") {
    return numberFormatter.format(0);
  }
  const parsed = Number(value);
  return numberFormatter.format(Number.isFinite(parsed) ? parsed : 0);
}