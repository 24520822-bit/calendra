export const QUERY_KEYS = {
  health: ["health"],
  me: ["auth", "me"],
  customers: ["customers", "list"],
  customer: (id: number) => ["customers", "detail", id] as const,
  staff: ["staff"],
  appointments: ["appointments", "list"],
  appointment: (id: number) => ["appointments", "detail", id] as const,
  customerAppointments: ["appointments", "customer"],
} as const;
