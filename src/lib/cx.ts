type ClassName<State> = string | ((state: State) => string | undefined) | undefined;

/** Join class names, skipping falsy values. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/**
 * Prepend our class to a Base UI `className`, which may be a string or a
 * function of component state.
 */
export function withClass<State>(base: string, className: ClassName<State>): ClassName<State> {
  if (typeof className === 'function') {
    return (state: State) => cx(base, className(state));
  }
  return cx(base, className);
}
