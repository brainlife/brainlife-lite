import { IApp } from '@/domains/app/App.model';
import theme from '@/app/theme';
import { ThemeProvider } from '@mui/material/styles';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import AppsPageListItem from './AppsPageListItem';

afterEach(cleanup);

const renderItem = (avatar?: string) =>
    render(
        <ThemeProvider theme={theme}>
            <MemoryRouter>
                <AppsPageListItem
                    app={{ _id: 'a1', name: 'LiFE', avatar, inputs: [], outputs: [], tags: [] } as unknown as IApp}
                    datatypesMap={undefined}
                    admins={[]}
                    isLoadingUsers={false}
                    isUsersError={false}
                    isFirst
                    isLast
                    height={120}
                />
            </MemoryRouter>
        </ThemeProvider>
    );

it('shows the app avatar when it loads', () => {
    const { container } = renderItem('https://example.com/life.png');
    expect(container.querySelector('img')).toHaveAttribute('src', 'https://example.com/life.png');
    expect(screen.queryByTestId('brand-avatar-fallback')).toBeNull();
});

it('shows the brainlife.io logo with a gear when the avatar is missing or fails to load', () => {
    renderItem(undefined);
    expect(screen.getByTestId('brand-avatar-fallback')).toBeInTheDocument();

    cleanup();
    const { container } = renderItem('https://example.com/broken.png');
    fireEvent.error(container.querySelector('img') as HTMLImageElement);
    expect(screen.getByTestId('brand-avatar-fallback')).toBeInTheDocument();
});
