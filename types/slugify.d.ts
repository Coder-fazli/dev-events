/**
 * Type declarations for slugify package
 * Since @types/slugify doesn't exist, we define our own
 */

declare module 'slugify' {
  interface SlugifyOptions {
    replacement?: string;
    remove?: RegExp;
    lower?: boolean;
    strict?: boolean;
    locale?: string;
    trim?: boolean;
  }

  function slugify(
    string: string,
    options?: SlugifyOptions | string
  ): string;

  namespace slugify {
    function extend(args: { [key: string]: string }): void;
  }

  export = slugify;
}
