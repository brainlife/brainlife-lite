import { AxiosError, AxiosHeaders } from 'axios';
import { expect, it } from 'vitest';
import { getApiErrorMessage } from './ProcessEditorAddAppModal.helpers.error';

const fallback = 'There was an error adding the app to the process';

function apiError(status: number, data: unknown) {
    const headers = new AxiosHeaders();
    return new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
        status,
        statusText: '',
        headers,
        config: { headers },
        data,
    });
}

it('shows the message the API sent, such as the already processed refusal', () => {
    const message =
        'Already processed: derivatives/fmriprep-24.1.1/sub-01/ already exists in this project. This App version was already run for subject 01, so it was not run again.';
    expect(
        getApiErrorMessage(apiError(409, { message, existing: ['derivatives/fmriprep-24.1.1/sub-01/'] }), fallback)
    ).toBe(message);
});

it.each([
    ['no response body', apiError(500, undefined)],
    ['an empty message', apiError(500, { message: '' })],
    ['a non-string message', apiError(500, { message: { code: 1 } })],
    ['a plain error', new Error('boom')],
    ['nothing', null],
])('falls back to the given text when the API sent %s', (_label, error) => {
    expect(getApiErrorMessage(error, fallback)).toBe(fallback);
});
