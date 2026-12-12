import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ReactNode } from 'react';
import { IResource } from '@/domains/resource/Resource.model';
import ResourceSectionConfiguration from './ResourceSectionConfiguration';

vi.mock('@/components/Layout/PageSection', () => ({
    default: ({ children }: { children: ReactNode }) => <section>{children}</section>,
}));

afterEach(cleanup);

const resource: IResource = {
    _id: 'public-resource',
    name: 'Public resource',
    avatar: '',
    envs: { FREESURFER_LICENSE: 'private-test-value' },
    citation: 'Public citation',
};

it.each([false, undefined])('hides environment variables when edit permission is %s', (_canedit) => {
    render(<ResourceSectionConfiguration resource={{ ...resource, _canedit }} />);
    expect(screen.queryByText('Environment variables')).not.toBeInTheDocument();
    expect(screen.queryByText(/private-test-value/)).not.toBeInTheDocument();
    expect(screen.getByText('Public citation')).toBeInTheDocument();
});

it('shows environment variables to resource editors', () => {
    render(<ResourceSectionConfiguration resource={{ ...resource, _canedit: true }} />);
    expect(screen.getByText(/private-test-value/)).toBeInTheDocument();
});
