export interface AlternatePublicationSnapshot {
  schemaVersion: 1;
  deployment: {
    revision: string;
    checkedAt: string;
    urls: readonly string[];
    equivalentLegalPages: readonly ('privacy' | 'terms')[];
  } | null;
}

// Set a reviewed snapshot after both regions' actual URLs have been checked.
export const activeSnapshot: AlternatePublicationSnapshot = { schemaVersion: 1, deployment: null };
