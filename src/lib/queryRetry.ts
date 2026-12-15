export function retryUnlessRefused(count: number, error: unknown): boolean {
    const status = (error as { response?: { status?: number } } | null)?.response?.status;
    return status !== 401 && status !== 403 && count < 3;
}
