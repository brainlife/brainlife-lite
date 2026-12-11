import type { NiiVue, NVMesh } from '@niivue/niivue';

// rc.16's TCK reader overwrites offsets[0] with the first tract's end and
// appends the final end twice (NaN separator + Infinity terminator). Restore
// the fenceposts without changing vertices or the order of any streamline.
export async function repairTckOffsets(nv: NiiVue, mesh: NVMesh) {
    const tract = mesh.trx;
    if (!/\.tck(?:[?#]|$)/i.test(mesh.url || '') || !tract || tract.offsets[0] === 0) return;
    const old = tract.offsets;
    if (!old.length) return;
    const hasDuplicateEnd = old.length > 1 && old[old.length - 1] === old[old.length - 2];
    const offsets = new Uint32Array(old.length + (hasDuplicateEnd ? 0 : 1));
    offsets.set(hasDuplicateEnd ? old.subarray(0, -1) : old, 1);
    tract.offsets = offsets;
    await nv.setTractOptions(nv.meshes.indexOf(mesh), {});
}
