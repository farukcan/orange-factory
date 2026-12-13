/** "appliesTo" → "applies to", "supersededBy" → "superseded by", "decided_at" → "decided at". */
export const keyLabel = (key: string): string =>
  key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").toLowerCase();
