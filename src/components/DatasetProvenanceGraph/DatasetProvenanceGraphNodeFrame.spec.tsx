import theme from '@/themeMui';
import { ThemeProvider } from '@mui/material';
import { render, screen } from '@testing-library/react';
import { ReactFlowProvider } from 'reactflow';
import { describe, expect, it } from 'vitest';
import DatasetProvenanceGraphNodeFrame from './DatasetProvenanceGraphNodeFrame';

const renderCircleRules = (selected: boolean) => {
    render(
        <ThemeProvider theme={theme}>
            <ReactFlowProvider>
                <DatasetProvenanceGraphNodeFrame id="1" selected={selected} background="gray" title="title">
                    <span>circle</span>
                </DatasetProvenanceGraphNodeFrame>
            </ReactFlowProvider>
        </ThemeProvider>
    );
    const circleClass = (screen.getByText('circle').parentElement as HTMLElement).className.split(' ').pop();
    return Array.from(document.styleSheets)
        .flatMap((sheet) => Array.from(sheet.cssRules))
        .filter((rule) => rule.cssText.startsWith(`.${circleClass}`))
        .map((rule) => rule.cssText)
        .join('\n');
};

describe('DatasetProvenanceGraphNodeFrame', () => {
    it('draws a dashed secondary outline around the circle when selected', () => {
        const rules = renderCircleRules(true);
        expect(rules).toContain('outline: 4px dashed');
        expect(rules).toContain('outline-color: var(--mui-palette-secondary-dark)');
    });

    it('draws no outline when not selected', () => {
        expect(renderCircleRules(false)).not.toContain('outline');
    });
});
