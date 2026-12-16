import { Box } from '@mui/material';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as treeSx from './PublicationPathTree.consts';

function emotionCss() {
    return Array.from(document.querySelectorAll('style[data-emotion]'))
        .map((style) => style.textContent)
        .join('');
}

describe('subject row styles', () => {
    it('lets the viewport rule win over the narrow container rule, as the old stylesheet did', () => {
        render(<Box sx={treeSx.subjectRow} />);

        const css = emotionCss().replace(/\s+/g, '');
        expect(css).toContain('@media(max-width:768px){.css-');
        expect(css).toContain('@container(max-width:520px){');
        expect(css).toMatch(
            /@container\(max-width:280px\)\{[^}]*\}@medianotalland\(max-width:768px\)\{[^}]*grid-template-columns:minmax\(0,1fr\);/
        );
    });

    it('keeps the three subject columns until the container gets narrow', () => {
        expect(treeSx.subjectRow.gridTemplateColumns).toBe(
            'minmax(0, 1fr) minmax(90px, 0.45fr) minmax(72px, max-content)'
        );
        expect(treeSx.subjectRow['@container (max-width: 520px)'].gridTemplateColumns).toBe('minmax(0, 1fr) auto');
    });
});

describe('cohort and datatype pills', () => {
    it('dims an inactive cohort chip and restores it when active', () => {
        expect(treeSx.cohortChip.opacity).toBe(0.5);
        expect(treeSx.activeCohortChip.opacity).toBe(1);
    });
});
