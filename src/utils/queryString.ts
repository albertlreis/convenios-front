export type QueryValue = string | number | boolean | null | undefined;

export function toQueryParams(input: Record<string, QueryValue>) {
  const params = new URLSearchParams();

  Object.entries(input).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }
    params.set(key, String(value));
  });

  return params;
}