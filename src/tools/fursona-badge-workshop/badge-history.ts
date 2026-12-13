import { badgeQrFields, contourSource, defaultBadgeCharacter, initialBadge, type BadgeContour, type BadgeDocument } from './badge-document';

export const historyLimit = 40;
export type BadgeUpdate = (document: BadgeDocument) => BadgeDocument;
export type BadgeHistory = Readonly<{
  past: readonly BadgeDocument[];
  present: BadgeDocument;
  future: readonly BadgeDocument[];
  pending?: { key: string; base: BadgeDocument };
}>;
export type BadgeHistoryAction =
  | { type: 'edit'; update: BadgeUpdate }
  | { type: 'preview'; key: string; update: BadgeUpdate }
  | { type: 'commit' | 'cancel'; key: string }
  | { type: 'undo' | 'redo' }
  | { type: 'reset'; contour?: BadgeContour | null }
  | { type: 'prepareDefaultContour'; contour: BadgeContour | null };

export const initialHistory: BadgeHistory = { past: [], present: initialBadge, future: [] };

function equal(a: BadgeDocument, b: BadgeDocument) {
  // Snapshots contain only short values and asset references. This also detects
  // a gesture that moved away from its initial value and then returned to it.
  return a === b || JSON.stringify(a) === JSON.stringify(b);
}

function commit(history: BadgeHistory, base: BadgeDocument, next: BadgeDocument): BadgeHistory {
  if (equal(base, next)) return history.pending ? { ...history, present: base, pending: undefined } : history;
  return { past: [...history.past, base].slice(-historyLimit), present: next, future: [] };
}

function settle(history: BadgeHistory) {
  return history.pending ? commit(history, history.pending.base, history.present) : history;
}

function withDefaultContour(design: BadgeDocument, contour: BadgeContour | null): BadgeDocument {
  const { physical, front } = design;
  if (physical.shape !== 'silhouette' || physical.contour || physical.contourIssue ||
      contourSource(front)?.id !== defaultBadgeCharacter.id) return design;
  return { ...design, physical: { ...physical, contour: contour ?? undefined, contourIssue: contour ? undefined : 'unusable' } };
}

export function badgeHistory(history: BadgeHistory, action: BadgeHistoryAction): BadgeHistory {
  if (action.type === 'prepareDefaultContour') {
    // Add the decoded outline to existing snapshots without recording an editing operation.
    const prepare = (design: BadgeDocument) => withDefaultContour(design, action.contour);
    const { past, present, future, pending } = history;
    return { past: past.map(prepare), present: prepare(present), future: future.map(prepare),
      pending: pending && { ...pending, base: prepare(pending.base) } };
  }
  if (action.type === 'preview') {
    const current = history.pending?.key === action.key ? history : settle(history);
    const next = action.update(current.present);
    if (next === current.present) return current;
    return { ...current, present: next, pending: current.pending ?? { key: action.key, base: current.present } };
  }
  if (action.type === 'commit' || action.type === 'cancel') {
    if (history.pending?.key !== action.key) return history;
    return action.type === 'commit' ? settle(history) : { ...history, present: history.pending.base, pending: undefined };
  }
  const current = settle(history);
  if (action.type === 'reset') {
    const design = action.contour === undefined ? initialBadge : withDefaultContour(initialBadge, action.contour);
    return commit(current, current.present, design);
  }
  if (action.type === 'edit') return commit(current, current.present, action.update(current.present));
  if (action.type === 'undo') {
    const previous = current.past.at(-1);
    return previous ? { past: current.past.slice(0, -1), present: previous, future: [current.present, ...current.future] } : current;
  }
  const [next, ...future] = current.future;
  return next ? { past: [...current.past, current.present], present: next, future } : current;
}

export function referencedBadgeImages(history: BadgeHistory) {
  const ids = new Set<string>();
  const documents = [...history.past, history.present, ...history.future];
  if (history.pending) documents.push(history.pending.base);
  for (const document of documents) {
    for (const face of [document.front, document.back]) {
      if (face.image) ids.add(face.image.id);
      if (face.fullArtwork?.image) ids.add(face.fullArtwork.image.id);
      if (face.originalImage) ids.add(face.originalImage.id);
      if (face.backgroundImage) ids.add(face.backgroundImage.id);
      if (face.logo) ids.add(face.logo.id);
      for (const field of badgeQrFields) {
        const image = face.qrAppearance?.[field]?.image;
        if (image) ids.add(image.id);
      }
    }
    for (const print of [document.lanyard.outer, document.lanyard.inner]) {
      if (print.image) ids.add(print.image.id);
    }
  }
  return ids;
}
