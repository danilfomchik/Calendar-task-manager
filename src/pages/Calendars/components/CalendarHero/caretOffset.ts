// The character offset in `element`'s text nearest the point clicked, for putting the caret there when the text turns
// into a field. A click beside the text (the row's padding, the Rename hint) lands before or after it.
export const caretOffsetAt = (element: HTMLElement, x: number, y: number): number => {
  const text = element.textContent ?? '';
  const {left, right} = element.getBoundingClientRect();

  if (x <= left) return 0;
  if (x >= right) return text.length;

  // the standard caretPositionFromPoint (Firefox, Chrome 128+, not yet in this TypeScript's DOM types), else WebKit's
  // caretRangeFromPoint
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => {offsetNode: Node; offset: number} | null;
  };
  const position = doc.caretPositionFromPoint?.(x, y);
  const range = position ? null : document.caretRangeFromPoint?.(x, y);
  const node = position ? position.offsetNode : range?.startContainer;
  const offset = position ? position.offset : range?.startOffset;

  if (!node || offset === undefined || !element.contains(node)) return text.length;

  return Math.min(offset, text.length);
};
