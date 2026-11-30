export const QUERY_KEYS = {
  health: ["health"],
  me: ["auth", "me"],
  customers: ["customers", "list"],
  customer: (id: number) => ["customers", "detail", id] as const,
  staff: ["staff"],
} as const;
