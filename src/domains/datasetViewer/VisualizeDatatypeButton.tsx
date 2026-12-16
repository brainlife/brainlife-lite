import { IDataset } from '@/domains/dataset/Dataset.model';
import { ITask, ITaskOutput } from '@/domains/instance/Instance.model';
import { Button, ButtonOwnProps } from '@mui/material';
import { forwardRef } from 'react';
import useDatasetViewer from './useDatasetViewer';
import DatasetViewerDialog from './DatasetViewerDialog';
import OmeZarrDisplayMenu from './OmeZarrDisplayMenu';
import VisualizerMenu from './VisualizerMenu';

const VisualizeDatatypeButton = forwardRef(function VisualizeDatatypeButton(
    {
        dataset, // either dataset OR runConfigs
        runConfigs, // either dataset OR runConfigs
        availableDatasets,
        openInModal = false,
        children,
        menuAnchorEl,
        onMenuClose,
        hideTrigger = false,
        ...buttonProps
    }: {
        dataset?: IDataset | undefined;
        runConfigs?: { task?: ITask; output?: ITaskOutput };
        availableDatasets?: IDataset[];
        openInModal?: boolean;
        menuAnchorEl?: HTMLElement | null;
        onMenuClose?: () => void;
        hideTrigger?: boolean;
    } & ButtonOwnProps,
    ref: React.ForwardedRef<HTMLButtonElement>
) {
    const viewer = useDatasetViewer({ dataset, runConfigs, availableDatasets, openInModal, menuAnchorEl, onMenuClose });

    return (
        <>
            <DatasetViewerDialog viewer={viewer} />
            <OmeZarrDisplayMenu
                anchorEl={viewer.displayMenuAnchor}
                frame={viewer.displayMenuFrame}
                onClose={viewer.handleDisplayMenuClose}
                onDisplayChange={viewer.handleOmeZarrDisplayChange}
                onContrastReset={viewer.handleOmeZarrContrastReset}
            />
            <VisualizerMenu
                anchorEl={viewer.visualizerMenuAnchorEl}
                hideTrigger={hideTrigger}
                isLoading={viewer.visualizersAreLoading}
                options={viewer.visualizerOptions}
                onClose={viewer.closeVisualizerMenu}
                onOptionSelect={viewer.handleVisualizerOptionClick}
            />
            {!hideTrigger && (
                <Button
                    {...buttonProps}
                    onClick={(e) => viewer.handleVisualizeButtonClick(e.currentTarget)}
                    loading={viewer.isBusy}
                    ref={ref}
                >
                    {children}
                </Button>
            )}
        </>
    );
});

export default VisualizeDatatypeButton;
