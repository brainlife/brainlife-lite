import { ETaskStatus } from '@/domains/instance/Instance.model';
import { getPastelColorForTaskStatus } from './useTaskStatusColor';

describe('getPastelColorForTaskStatus', () => {
    it('returns the pastel color for a mapped status', () => {
        expect(getPastelColorForTaskStatus(ETaskStatus.FINISHED)).toBe('#edf7ed');
    });

    it('returns undefined when the status is undefined', () => {
        expect(getPastelColorForTaskStatus(undefined)).toBeUndefined();
    });

    it('returns undefined for a status with no pastel color', () => {
        expect(getPastelColorForTaskStatus(ETaskStatus.WAITING)).toBeUndefined();
    });
});
