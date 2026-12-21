/** @param {string} file */
export const isSpec = (file) => /\.(spec|test)\.[cm]?[jt]sx?$/.test(file);

/** @param {string} file */
export const isMock = (file) => file.startsWith('src/mocks/') || /(^|\/)__(mocks|fixtures)__\//.test(file);
