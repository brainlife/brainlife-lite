import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import ResourceAvatar from './ResourceAvatar';

afterEach(cleanup);

it('shows the avatar image when the url is set', () => {
    render(<ResourceAvatar avatar="https://example.com/a.png" alt="GPU" iconSize={20} />);
    expect(screen.getByRole('img', { name: 'GPU' })).toHaveAttribute('src', 'https://example.com/a.png');
});

it('shows the resource icon when there is no avatar', () => {
    render(<ResourceAvatar avatar="" alt="GPU" iconSize={20} />);
    expect(screen.queryByRole('img', { name: 'GPU' })).toBeNull();
    expect(screen.getByTestId('resource-avatar-fallback')).toBeInTheDocument();
});

it('falls back to the resource icon when the image fails to load', () => {
    render(<ResourceAvatar avatar="https://example.com/broken.png" alt="GPU" iconSize={20} />);
    fireEvent.error(screen.getByRole('img', { name: 'GPU' }));
    expect(screen.queryByRole('img', { name: 'GPU' })).toBeNull();
    expect(screen.getByTestId('resource-avatar-fallback')).toBeInTheDocument();
});

it('tries the image again when the avatar url changes', () => {
    const { rerender } = render(<ResourceAvatar avatar="https://example.com/broken.png" alt="GPU" iconSize={20} />);
    fireEvent.error(screen.getByRole('img', { name: 'GPU' }));
    rerender(<ResourceAvatar avatar="https://example.com/fixed.png" alt="GPU" iconSize={20} />);
    expect(screen.getByRole('img', { name: 'GPU' })).toHaveAttribute('src', 'https://example.com/fixed.png');
});
