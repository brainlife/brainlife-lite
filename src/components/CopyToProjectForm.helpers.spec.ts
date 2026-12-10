import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import { getCopyErrorMessage } from './CopyToProjectForm.helpers';

function axiosFailure(data: unknown) {
    const config = { headers: new AxiosHeaders() };
    return new AxiosError(
        'failed',
        'ERR_BAD_REQUEST',
        config,
        {},
        { status: 400, statusText: '', headers: {}, config, data }
    );
}

describe('getCopyErrorMessage', () => {
    it('uses the message from an axios error response', () => {
        expect(getCopyErrorMessage(axiosFailure({ message: 'Project is full', errors: ['x'] }))).toBe(
            'Project is full'
        );
    });

    it('joins the errors array when the response has no message', () => {
        expect(getCopyErrorMessage(axiosFailure({ errors: ['one', 'two'] }))).toBe('one, two');
    });

    it('falls back for an axios error with an empty response body', () => {
        expect(getCopyErrorMessage(axiosFailure({}))).toBe('There was an error adding data');
    });

    it('falls back for a non-axios error', () => {
        expect(getCopyErrorMessage(new Error('boom'))).toBe('There was an error adding data');
    });
});
