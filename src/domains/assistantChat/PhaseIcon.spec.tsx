import { render } from '@testing-library/react';
import { EReactPhase } from '@/domains/assistant/Assistant.model';
import PhaseIcon from './PhaseIcon';

describe('PhaseIcon', () => {
    it('draws the icon for a known phase', () => {
        const { container } = render(<PhaseIcon phase={EReactPhase.ACTION} size={12} color="red" />);
        expect(container.querySelector('svg')).toHaveClass('lucide-wrench');
    });

    it('draws a brain for a phase this client does not know yet', () => {
        const { container } = render(<PhaseIcon phase={'reflection' as EReactPhase} size={12} color="red" />);
        expect(container.querySelector('svg')).toHaveClass('lucide-brain');
    });
});
