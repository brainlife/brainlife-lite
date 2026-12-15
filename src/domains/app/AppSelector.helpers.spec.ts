import { getAppLabel } from './AppSelector.helpers';

describe('getAppLabel', () => {
    it('prefers app name, then id, then unknown', () => {
        expect(getAppLabel({ _id: 'app-1', name: 'Preprocess App', desc: '', inputs: [], outputs: [] })).toBe(
            'Preprocess App'
        );
        expect(getAppLabel({ _id: 'app-2', name: '', desc: '', inputs: [], outputs: [] })).toBe('app-2');
        expect(getAppLabel({ _id: '', name: '', desc: '', inputs: [], outputs: [] })).toBe('Unknown app');
    });
});
