import { describe, expect, it, vi } from 'vitest';
import type { NiiVue, NVMesh } from '@niivue/niivue';
import { repairTckOffsets } from './niivueTracts';

describe('rc.16 TCK fencepost repair', () => {
    it.each([
        [3, 3],
        [3, 7, 7],
    ])('preserves every streamline for offsets %j', async (...offsets) => {
        const vertices = new Float32Array(21);
        const mesh = { url: '/tract.tck?at=token', trx: { offsets: new Uint32Array(offsets), vertices } } as NVMesh;
        const nv = { meshes: [mesh], setTractOptions: vi.fn().mockResolvedValue(undefined) } as unknown as NiiVue;
        await repairTckOffsets(nv, mesh);
        expect(Array.from(mesh.trx!.offsets)).toEqual([0, ...offsets.slice(0, -1)]);
        expect(mesh.trx!.vertices).toBe(vertices);
        expect(nv.setTractOptions).toHaveBeenCalledWith(0, {});
        await repairTckOffsets(nv, mesh);
        expect(nv.setTractOptions).toHaveBeenCalledTimes(1);
    });
});
