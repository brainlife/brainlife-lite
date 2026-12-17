import { Box, Divider, Typography } from '@mui/material';
import { XIcon } from 'lucide-react';
import DatatypeChip from './DatatypeChip';
import type { ChipStyle } from './Datatype';

interface DatatypeMeasureProps {
    measureRef: React.RefObject<HTMLDivElement>;
    name: string;
    datatypeTags: string[];
    annotations: string[];
    chipStyle: ChipStyle;
    ignored: boolean;
    showAnnotationsPrefix: boolean;
    hasDeleteAnnotation: boolean;
}

// Natural-width measure of the trailing content (tags + annotations)
const DatatypeMeasure: React.FC<DatatypeMeasureProps> = ({
    measureRef,
    name,
    datatypeTags,
    annotations,
    chipStyle,
    ignored,
    showAnnotationsPrefix,
    hasDeleteAnnotation,
}) => {
    const hasAnnotations = annotations.length > 0;
    return (
        <Box
            ref={measureRef}
            aria-hidden
            sx={{
                position: 'absolute',
                visibility: 'hidden',
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                whiteSpace: 'nowrap',
            }}
        >
            {datatypeTags.map((tag) => (
                <Box key={tag} data-measure-tag sx={{ display: 'inline-flex' }}>
                    <DatatypeChip tag={tag} chipStyle={chipStyle} ignored={ignored} />
                </Box>
            ))}
            <Box data-measure-tag-overflow sx={{ display: 'inline-flex' }}>
                <DatatypeChip tag={`+${Math.max(datatypeTags.length, 1)}`} chipStyle={chipStyle} ignored={ignored} />
            </Box>
            {hasAnnotations && (
                <>
                    {name && (
                        <Box data-measure-chrome sx={{ display: 'inline-flex', alignItems: 'center' }}>
                            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
                        </Box>
                    )}
                    {showAnnotationsPrefix && (
                        <Typography
                            data-measure-annotations-prefix
                            variant="body2"
                            sx={{ fontSize: `${chipStyle.fontSize}px`, mr: 0.5 }}
                        >
                            Annotations:
                        </Typography>
                    )}
                    {annotations.map((annotation, index) => (
                        <Box
                            key={annotation}
                            data-measure-annotation
                            sx={{ display: 'inline-flex', alignItems: 'center' }}
                        >
                            {index > 0 && (
                                <Typography component="span" sx={{ fontSize: `${chipStyle.fontSize}px`, mx: 0.5 }}>
                                    ·
                                </Typography>
                            )}
                            <Typography
                                variant="body2"
                                sx={{
                                    fontSize: `${chipStyle.fontSize}px`,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 0.25,
                                }}
                            >
                                {annotation}
                                {hasDeleteAnnotation && <XIcon size={chipStyle.fontSize} />}
                            </Typography>
                        </Box>
                    ))}
                    <Typography
                        data-measure-annotation-overflow
                        variant="body2"
                        sx={{ fontSize: `${chipStyle.fontSize}px`, ml: 0.5 }}
                    >
                        +{Math.max(annotations.length, 1)}
                    </Typography>
                </>
            )}
        </Box>
    );
};

export default DatatypeMeasure;
