/// <reference types="vite/client" />
/// <reference types="vite-plugin-svgr/client" />

declare module 'plotly.js/dist/plotly' {
    import * as Plotly from 'plotly.js';
    export default Plotly;
}
