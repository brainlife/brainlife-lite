import type { HTMLAttributes, Key } from 'react';

/** The props MUI's Autocomplete passes to `renderOption`. MUI types `key` as `any`; annotate the parameter with this. */
export type AutocompleteOptionProps = HTMLAttributes<HTMLLIElement> & { key: Key };
