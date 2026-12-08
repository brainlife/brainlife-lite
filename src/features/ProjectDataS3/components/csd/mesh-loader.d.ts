import type { NiiVue, NVMesh } from '@niivue/niivue';
export function createMeshLoader(nv: NiiVue): {
    add(options: Parameters<NiiVue['addMesh']>[0]): Promise<NVMesh>;
    remove(mesh: NVMesh): Promise<void>;
    settled(): Promise<unknown>;
};
