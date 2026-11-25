// import 'regenerator-runtime/runtime';
// import React from 'react';
// global.React = React;

import '@testing-library/jest-dom/vitest';

// Node's global localStorage can be present but undefined unless --localstorage-file
// is set, which hides jsdom storage and breaks viewer URL tests.
if (typeof globalThis.localStorage === 'undefined' || !globalThis.localStorage) {
    const entries = new Map<string, string>();
    const memoryStorage: Storage = {
        get length() {
            return entries.size;
        },
        clear() {
            entries.clear();
        },
        getItem(key) {
            return entries.get(key) ?? null;
        },
        key(index) {
            return [...entries.keys()][index] ?? null;
        },
        removeItem(key) {
            entries.delete(key);
        },
        setItem(key, value) {
            entries.set(String(key), String(value));
        },
    };
    Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: memoryStorage,
    });
}
