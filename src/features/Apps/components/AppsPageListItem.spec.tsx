import { IApp } from '@/models/App.model';
import theme from '@/themeMui';
import { ThemeProvider } from '@mui/material/styles';
import { cleanup, fireEvent, render } from '@testing-library/react';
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

const avatarImage = (container: HTMLElement) => container.querySelector('img') as HTMLImageElement;

it('shows the app avatar cropped to the square', () => {
    const { container } = renderItem('https://example.com/life.png');
    expect(avatarImage(container)).toHaveAttribute('src', 'https://example.com/life.png');
    expect(avatarImage(container)).toHaveStyle({ objectFit: 'cover' });
});

it('fits the brainlife.io logo when an avatar fails, the same as when there is none', () => {
    const { container } = renderItem('https://example.com/broken.png');
    fireEvent.error(avatarImage(container));
    const fallback = avatarImage(container);
    expect(fallback.getAttribute('src')).not.toBe('https://example.com/broken.png');
    expect(fallback).toHaveStyle({ objectFit: 'contain' });

    cleanup();
    const { container: none } = renderItem(undefined);
    expect(avatarImage(none).getAttribute('src')).toBe(fallback.getAttribute('src'));
    expect(avatarImage(none)).toHaveStyle({ objectFit: 'contain' });
});
