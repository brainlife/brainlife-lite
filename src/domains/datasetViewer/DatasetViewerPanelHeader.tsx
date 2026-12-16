import { Box, Button, IconButton, Tooltip, Typography } from '@mui/material';
import { OpenInFull } from '@mui/icons-material';
import { SlidersHorizontal } from 'lucide-react';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { getDatasetHeaderLabel } from './DatasetViewerSidebar.helpers';
import { ComparisonCode } from './VisualizeDatatypeButton.helpers';

export default function DatasetViewerPanelHeader({
    itemId,
    item,
    comparisonCode,
    isSelectedPanel,
    panelCount,
    isDenseCompareView,
    isFocused,
    hasOmeZarr,
    onFocusToggle,
    onFocusToggleRef,
    onDisplayMenuOpen,
}: {
    itemId: string;
    item: IDataset;
    comparisonCode: ComparisonCode | undefined;
    isSelectedPanel: boolean;
    panelCount: number;
    isDenseCompareView: boolean;
    isFocused: boolean;
    hasOmeZarr: boolean;
    onFocusToggle: (datasetId: string) => void;
    onFocusToggleRef: (datasetId: string, buttonElement: HTMLButtonElement | null) => void;
    onDisplayMenuOpen: (datasetId: string, anchor: HTMLElement) => void;
}) {
    return (
        <Box
            sx={{
                px: isDenseCompareView ? 0.75 : 1,
                py: isDenseCompareView ? 0.25 : 0.5,
                borderBottom: 1,
                borderColor: 'divider',
                bgcolor: 'background.paper',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    minWidth: 0,
                }}
            >
                {comparisonCode ? (
                    <Tooltip title={`Dataset code ${comparisonCode.index}`}>
                        <Box
                            component="span"
                            sx={{
                                minWidth: 18,
                                height: 18,
                                px: 0.25,
                                borderRadius: 999,
                                bgcolor: comparisonCode.color,
                                color: '#fff',
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                            }}
                            aria-hidden
                        >
                            {comparisonCode.index}
                        </Box>
                    </Tooltip>
                ) : null}
                <Typography variant="caption" noWrap sx={{ minWidth: 0 }}>
                    {getDatasetHeaderLabel(item)}
                </Typography>
            </Box>
            {isSelectedPanel &&
                panelCount > 1 &&
                (isDenseCompareView ? (
                    <Tooltip title={isFocused ? 'Return to grid view' : `Focus ${getDatasetHeaderLabel(item)} panel`}>
                        <IconButton
                            ref={(buttonElement) => {
                                onFocusToggleRef(itemId, buttonElement);
                            }}
                            size="small"
                            aria-label={
                                isFocused
                                    ? `Exit focus mode for ${getDatasetHeaderLabel(item)}`
                                    : `Focus ${getDatasetHeaderLabel(item)} panel`
                            }
                            onClick={() => onFocusToggle(itemId)}
                            sx={{ flexShrink: 0 }}
                        >
                            <OpenInFull fontSize="small" />
                        </IconButton>
                    </Tooltip>
                ) : (
                    <Button
                        ref={(buttonElement) => {
                            onFocusToggleRef(itemId, buttonElement);
                        }}
                        size="small"
                        variant="text"
                        startIcon={<OpenInFull fontSize="small" />}
                        aria-label={
                            isFocused
                                ? `Exit focus mode for ${getDatasetHeaderLabel(item)}`
                                : `Focus ${getDatasetHeaderLabel(item)} panel`
                        }
                        onClick={() => onFocusToggle(itemId)}
                        sx={{
                            minWidth: 'auto',
                            fontSize: '0.7rem',
                            px: 0.75,
                            py: 0,
                            flexShrink: 0,
                        }}
                    >
                        {isFocused ? 'Grid view' : 'Focus'}
                    </Button>
                ))}
            {hasOmeZarr ? (
                <Button
                    size="small"
                    variant="text"
                    startIcon={<SlidersHorizontal size={14} />}
                    onClick={(event) => onDisplayMenuOpen(itemId, event.currentTarget)}
                    sx={{
                        ml: 'auto',
                        minWidth: 'auto',
                        fontSize: '0.7rem',
                    }}
                >
                    Display
                </Button>
            ) : null}
        </Box>
    );
}
