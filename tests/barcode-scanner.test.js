import { describe, it, expect, vi } from 'vitest';
import { onBarcodeScan } from '../src/utils/barcode-scanner.js';

function type(target, keys, gapMs, start = 1000) {
  keys.forEach((key, index) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    Object.defineProperty(event, 'timeStamp', { value: start + index * gapMs });
    target.dispatchEvent(event);
  });
}

describe('onBarcodeScan', () => {
  it('reports a fast burst of keys that ends in Enter', () => {
    const callback = vi.fn();
    const stop = onBarcodeScan(callback);
    type(window, [...'7501234567890', 'Enter'], 5);
    expect(callback).toHaveBeenCalledWith('7501234567890');
    stop();
  });

  it('ignores people typing, short codes, and keys sent to a form field', () => {
    const callback = vi.fn();
    const stop = onBarcodeScan(callback);
    type(window, [...'7501234567890', 'Enter'], 150); // human pace
    type(window, [...'123', 'Enter'], 5); // too short to be a barcode
    const input = document.createElement('input');
    document.body.appendChild(input);
    type(input, [...'7501234567890', 'Enter'], 5); // the field gets the scan itself
    expect(callback).not.toHaveBeenCalled();
    stop();
    input.remove();
  });

  it('stops listening once stopped', () => {
    const callback = vi.fn();
    onBarcodeScan(callback)();
    type(window, [...'7501234567890', 'Enter'], 5);
    expect(callback).not.toHaveBeenCalled();
  });
});
