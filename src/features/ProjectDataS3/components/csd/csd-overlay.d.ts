import type { NiiVue } from '@niivue/niivue';
import type { createMeshLoader } from './mesh-loader';
export function attachCsdOverlay(
    nv: NiiVue,
    loader: ReturnType<typeof createMeshLoader>,
    volume: NiiVue['volumes'][number],
    controlsHost: HTMLElement
): { refresh(): void; dispose(): Promise<void> };
