import { statusColors } from '@/domains/task/Task.consts';
import { brandColors } from './theme';

describe('theme palette', () => {
    it('keeps the running status color equal to the brand light blue', () => {
        expect(statusColors.running).toBe(brandColors.lightBlue);
    });
});
