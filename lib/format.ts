export function formatDate(value?: string | null, includeTime = false) {
  if (!value) return "Nunca";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    ...(includeTime ? { timeStyle: "short" } : {}),
  }).format(new Date(value));
}

export function truncate(value: string, size = 42) {
  return value.length > size ? `${value.slice(0, size)}…` : value;
}
