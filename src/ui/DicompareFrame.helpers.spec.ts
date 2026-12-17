import { expect, it } from 'vitest';
import { parseDicompareMessage } from './DicompareFrame.helpers';

it('reads the four dicompare events', () => {
    expect(parseDicompareMessage({ type: 'dicompare:ready' })).toEqual({ type: 'dicompare:ready' });
    expect(parseDicompareMessage({ type: 'dicompare:open-failed', message: 'no' })).toEqual({
        type: 'dicompare:open-failed',
        message: 'no',
    });
    expect(parseDicompareMessage({ type: 'dicompare:saved', protocol: 'p', version: 2, extra: 1 })).toEqual({
        type: 'dicompare:saved',
        protocol: 'p',
        version: 2,
    });
    expect(parseDicompareMessage({ type: 'dicompare:report-saved', report: null, status: 'flagged' })).toEqual({
        type: 'dicompare:report-saved',
        report: null,
        status: 'flagged',
    });
});

it('ignores unknown or malformed messages', () => {
    expect(parseDicompareMessage(null)).toBeNull();
    expect(parseDicompareMessage('dicompare:ready')).toBeNull();
    expect(parseDicompareMessage({ type: 'other' })).toBeNull();
    expect(parseDicompareMessage({ type: 'dicompare:saved', protocol: 'p' })).toBeNull();
    expect(parseDicompareMessage({ type: 'dicompare:report-saved', report: 'r' })).toBeNull();
});
