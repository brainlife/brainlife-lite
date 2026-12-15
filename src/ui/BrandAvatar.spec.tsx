import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { Cpu } from 'lucide-react';
import BrandAvatar from './BrandAvatar';

afterEach(cleanup);

it('shows the avatar image when the url is set', () => {
    render(<BrandAvatar badge={Cpu} avatar="https://example.com/a.png" alt="GPU" iconSize={20} />);
    expect(screen.getByRole('img', { name: 'GPU' })).toHaveAttribute('src', 'https://example.com/a.png');
});

it('shows the logo with the badge when there is no avatar', () => {
    render(<BrandAvatar badge={Cpu} avatar="" alt="GPU" iconSize={20} />);
    expect(screen.queryByRole('img', { name: 'GPU' })).toBeNull();
    expect(screen.getByTestId('brand-avatar-fallback')).toBeInTheDocument();
});

it('falls back to the logo with the badge when the image fails to load', () => {
    render(<BrandAvatar badge={Cpu} avatar="https://example.com/broken.png" alt="GPU" iconSize={20} />);
    fireEvent.error(screen.getByRole('img', { name: 'GPU' }));
    expect(screen.queryByRole('img', { name: 'GPU' })).toBeNull();
    expect(screen.getByTestId('brand-avatar-fallback')).toBeInTheDocument();
});

it('tries the image again when the avatar url changes', () => {
    const { rerender } = render(
        <BrandAvatar badge={Cpu} avatar="https://example.com/broken.png" alt="GPU" iconSize={20} />
    );
    fireEvent.error(screen.getByRole('img', { name: 'GPU' }));
    rerender(<BrandAvatar badge={Cpu} avatar="https://example.com/fixed.png" alt="GPU" iconSize={20} />);
    expect(screen.getByRole('img', { name: 'GPU' })).toHaveAttribute('src', 'https://example.com/fixed.png');
});
