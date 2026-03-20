export const moneyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

const compactNumberFormatter = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 1,
  minimumFractionDigits: 0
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

export function formatMoneyCompact(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") {
    return moneyFormatter.format(0);
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return moneyFormatter.format(0);
  }

  const absolute = Math.abs(parsed);
  if (absolute < 1000) {
    return moneyFormatter.format(parsed);
  }

  const suffixes = [
    { min: 1_000_000_000, suffix: " bi" },
    { min: 1_000_000, suffix: " mi" },
    { min: 1_000, suffix: " mil" }
  ];

  const matched = suffixes.find((item) => absolute >= item.min);
  if (!matched) {
    return moneyFormatter.format(parsed);
  }

  const scaled = parsed / matched.min;
  return `R$ ${compactNumberFormatter.format(scaled)}${matched.suffix}`;
}
