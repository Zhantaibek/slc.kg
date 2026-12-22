/** A shortcode, or a parameter of one, the engine does not render yet. */
export class UnsupportedError extends Error {
  constructor(what: string) {
    super(`Bold Builder: not supported yet: ${what}`);
    this.name = 'UnsupportedError';
  }
}
