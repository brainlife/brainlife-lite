import { useState } from 'react';

/** Local state seeded from `source` that the user can edit, and that a new `source` replaces. */
export function useResettableState<T>(source: T) {
    const [state, setState] = useState(source);
    const [prevSource, setPrevSource] = useState(source);
    if (prevSource !== source) {
        setPrevSource(source);
        setState(source);
    }
    return [state, setState] as const;
}
