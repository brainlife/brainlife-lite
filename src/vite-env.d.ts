/// <reference types="vite/client" />
/// <reference types="vite-plugin-svgr/client" />

// The optional ones may be left out of a .env file; the code that reads them has a fallback or turns the feature off.
interface ImportMetaEnv {
    readonly VITE_WAREHOUSE_API_URL: string;
    readonly VITE_AMARETTI_API_URL: string;
    readonly VITE_AUTH_API_URL: string;
    readonly VITE_AUTH_URL_LOGIN: string;
    readonly VITE_EVENT_WS_URL: string;
    readonly VITE_ASSISTANT_API_URL: string;
    readonly VITE_ASSISTANT_WS_URL?: string;
    readonly VITE_LEGACY_UI_URL?: string;
    readonly VITE_EZBIDS_API_URL?: string;
    readonly VITE_EZBIDS_URL?: string;
    readonly VITE_DICOMPARE_URL?: string;
    readonly VITE_INTEGRATION_TRACTSEXPLORER_URL?: string;
    /** Set by `define` in vite.config.ts, not by a .env file. */
    readonly VALIDATION_ENGINE_DEV_PROXY?: boolean;
}
