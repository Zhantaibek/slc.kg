// PHP unserialize() for the scalar/array data WordPress keeps in postmeta and options.
// Arrays come back as plain objects (keys in their original order) or as JS arrays when the
// keys are 0..n-1. Byte lengths are UTF-8, as PHP counts them.

export function phpUnserialize(input) {
  const buf = Buffer.from(input, 'utf8');
  let i = 0;
  const readUntil = (ch) => {
    const j = buf.indexOf(ch, i);
    if (j < 0) throw new Error(`unserialize: expected "${ch}" after ${i}`);
    const s = buf.toString('utf8', i, j);
    i = j + 1;
    return s;
  };
  const expect = (ch) => {
    if (String.fromCharCode(buf[i]) !== ch) throw new Error(`unserialize: expected "${ch}" at ${i}`);
    i++;
  };
  function value() {
    const type = String.fromCharCode(buf[i]);
    i += 2; // "x:"
    switch (type) {
      case 'N': // "N;"
        return null;
      case 'b':
        return readUntil(';') === '1';
      case 'i':
        return parseInt(readUntil(';'), 10);
      case 'd':
        return parseFloat(readUntil(';'));
      case 's': {
        const len = parseInt(readUntil(':'), 10);
        expect('"');
        const s = buf.toString('utf8', i, i + len);
        i += len;
        expect('"');
        expect(';');
        return s;
      }
      case 'a': {
        const n = parseInt(readUntil(':'), 10);
        expect('{');
        const entries = [];
        for (let k = 0; k < n; k++) entries.push([value(), value()]);
        expect('}');
        const isList = entries.every(([key], idx) => key === idx);
        return isList ? entries.map(([, v]) => v) : Object.fromEntries(entries);
      }
      default:
        throw new Error(`unserialize: unsupported type "${type}" at ${i - 2}`);
    }
  }
  return value();
}
