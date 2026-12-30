/**
 * Handheld scanners type the code like a very fast keyboard and press Enter. This tells such a burst apart
 * from a person typing, and leaves focused fields alone so a scan into a form field still lands there.
 */
const MAX_GAP_MS = 50; // scanners send a key every few ms; people take 100 ms or more
const MIN_LENGTH = 4;

export function onBarcodeScan(callback, target = window) {
  let buffer = '';
  let last = 0;

  const handler = (event) => {
    const element = event.target;
    if (element && (element.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName))) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const now = event.timeStamp || performance.now();
    if (now - last > MAX_GAP_MS) buffer = '';
    last = now;

    if (event.key === 'Enter') {
      if (buffer.length >= MIN_LENGTH) {
        event.preventDefault();
        callback(buffer);
      }
      buffer = '';
    } else if (event.key.length === 1) {
      buffer += event.key;
    }
  };

  target.addEventListener('keydown', handler);
  return () => target.removeEventListener('keydown', handler);
}
