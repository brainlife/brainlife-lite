import { ThemeProvider } from '@mui/material';
import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import theme from '@/app/theme';
import { IResource } from '@/domains/resource/Resource.model';
import ResourceSectionApps from './ResourceSectionApps';

it('shows the request count and success rate of each app', () => {
    const resource: IResource = {
        _id: 'r1',
        name: 'R',
        avatar: '',
        config: {
            services: [
                { name: 'brainlife/app-a', score: 10 },
                { name: 'brainlife/app-b', score: 10 },
            ],
        },
        stats: { services: { 'brainlife/app-a': { running: 40, finished: 3, failed: 1 } } },
    };
    render(
        <ThemeProvider theme={theme}>
            <ResourceSectionApps resource={resource} />
        </ThemeProvider>
    );
    expect(screen.getByText('40 requests · 75.0% success')).toBeInTheDocument();
    expect(screen.getAllByText(/requests/)).toHaveLength(1);
});
