import { isAxiosError } from 'axios';

export function getCopyErrorMessage(error: unknown): string {
    const response = isAxiosError<{ message?: string; errors?: string[] }>(error) ? error.response?.data : undefined;
    return response?.message || response?.errors?.join(', ') || 'There was an error adding data';
}
