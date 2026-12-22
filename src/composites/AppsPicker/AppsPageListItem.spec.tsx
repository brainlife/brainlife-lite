import { IApp } from '@/domains/app/App.model';
import theme from '@/app/theme';
import { ThemeProvider } from '@mui/material/styles';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import AppsPageListItem from './AppsPageListItem';

afterEach(cleanup);

const renderItem = (avatar?: string, props: Partial<ComponentProps<typeof AppsPageListItem>> = {}) =>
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
                    {...props}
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

it('links to the app page when it is not selectable', () => {
    renderItem();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/apps/a1');
    expect(screen.queryByRole('button')).toBeNull();
});

it('is neither a link nor a button without an app id', () => {
    renderItem(undefined, { app: { name: 'LiFE', inputs: [], outputs: [], tags: [] } as unknown as IApp });
    expect(screen.getByText('LiFE')).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
});

it('is a button that selects the app when selectable', () => {
    const onSelect = vi.fn();
    renderItem(undefined, { onSelect, isSelected: true });
    const button = screen.getByRole('button', { pressed: true });
    fireEvent.click(button);
    expect(onSelect).toHaveBeenCalledOnce();
    expect(button).toHaveAttribute('aria-disabled', 'false');
    expect(button).toHaveStyle({ cursor: 'pointer' });
    expect(screen.queryByRole('link')).toBeNull();
});

it('ignores clicks when selectable but disabled', () => {
    const onSelect = vi.fn();
    renderItem(undefined, { onSelect, isDisabled: true });
    const button = screen.getByRole('button', { pressed: false });
    fireEvent.click(button);
    expect(onSelect).not.toHaveBeenCalled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveStyle({ cursor: 'not-allowed' });
});
