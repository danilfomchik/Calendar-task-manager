import 'react';

// React 18's types predate the `inert` attribute; React 18 passes the empty string through as the boolean attribute
declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- must match the declaration it merges into
  interface HTMLAttributes<T> {
    inert?: '' | undefined;
  }
}
