import { create } from 'zustand';

export const usePipelineStore = create<{ test: string }>()((set) => {
    return {
        test: 'YES',
    };
});
