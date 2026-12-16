import { Box } from '@mui/material';
import { X } from 'lucide-react';
import * as s3Sx from './PublicS3PathBrowser.consts';

interface PublicS3SelectedPathsProps {
    selectedPaths: string[];
    getLabel: (path: string) => string;
    onPathJump: (path: string) => void;
    onPathRemove: (path: string) => void;
}

function PublicS3SelectedPaths({ selectedPaths, getLabel, onPathJump, onPathRemove }: PublicS3SelectedPathsProps) {
    return (
        <Box sx={s3Sx.summary}>
            <Box component="span" sx={s3Sx.summaryLabel}>
                Selected paths
            </Box>
            <Box sx={s3Sx.summaryChips}>
                {[...selectedPaths]
                    .sort((left, right) => left.localeCompare(right))
                    .map((path) => (
                        <Box component="span" sx={s3Sx.summaryChip} key={path} title={path}>
                            <Box
                                component="button"
                                sx={s3Sx.summaryChipPath}
                                type="button"
                                onClick={() => onPathJump(path)}
                                title={`Show ${path} in tree`}
                            >
                                {getLabel(path)}
                            </Box>
                            <Box
                                component="button"
                                type="button"
                                sx={s3Sx.summaryChipRemove}
                                onClick={() => onPathRemove(path)}
                                title={`Remove ${path}`}
                                aria-label={`Remove ${path}`}
                            >
                                <X size={12} />
                            </Box>
                        </Box>
                    ))}
            </Box>
        </Box>
    );
}

export default PublicS3SelectedPaths;
