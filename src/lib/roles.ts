// Single source of truth for how account roles are named in the UI.
// The stored values ('shipper' | 'carrier' | 'broker') never change — only these labels.

export const ROLE_LABELS: Record<string, string> = {
  shipper: 'Moving Company',
  carrier: 'Carrier',
  broker: 'Household Goods Broker',
};

// Safe lookup for any role string coming from the API
export function roleLabel(role: string | null | undefined): string {
  if (!role) return '';
  return ROLE_LABELS[role] ?? role;
}
