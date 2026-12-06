import { expect, it, vi } from 'vitest';
import { reportUrl } from './useReportTicket';

vi.mock('@/axios.config', () => ({ default: { post: vi.fn() } }));

it('builds the report url without a duplicate slash', () => {
    const base = import.meta.env.VITE_WAREHOUSE_API_URL;
    expect(reportUrl('/dashboard/p/report/d/t/x/index.html')).toBe(`${base}dashboard/p/report/d/t/x/index.html`);
    expect(reportUrl('dashboard/p/index.html')).toBe(`${base}dashboard/p/index.html`);
});
