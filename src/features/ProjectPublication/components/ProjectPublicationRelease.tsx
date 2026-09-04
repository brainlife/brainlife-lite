import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Avatar,
    Box,
    Chip,
    Paper,
    Typography,
    Link as MuiLink,
} from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { forwardRef, useMemo } from 'react';
import Citation from '@components/Citation';
import CopyButtonCitation from '@/components/CopyButton/CopyButtonCitation';
import Datatype from '@/components/Datatype';
import { IApp } from '@models/App.model';
import { IPublicationRelease } from '@models/Publication.model';
import ExpandableText from '@/components/ExpandableText';

const Ref = forwardRef<
    {
        titleRef: HTMLElement | null;
        dataRef: HTMLElement | null;
        preprocessingRef: HTMLElement | null;
        analysisRef: HTMLElement | null;
    }[],
    IPublicationRelease & { index: number }
>(function ProjectPublicationRelease({ name, sets = [], index, apps = [], subjects, sessions, create_date }, ref) {
    const formattedDate = useMemo(() => {
        return new Date(create_date || '').toLocaleDateString();
    }, [create_date]);

    return (
        <Paper
            elevation={0}
            variant="outlined"
            sx={{ mb: 2 }}
            ref={(el) => {
                if (typeof ref === 'object' && !!ref?.current && !!ref.current[index]) {
                    ref.current[index].titleRef = el;
                }
            }}
        >
            <Accordion elevation={0} variant="outlined" defaultExpanded sx={{ '&:before': { display: 'none' } }}>
                <AccordionSummary expandIcon={<ChevronDown size={18} />} sx={{ px: 2 }}>
                    <Typography variant="subtitle1" fontWeight="bold" color="primary.main" sx={{ mr: 2 }}>
                        {name}
                    </Typography>
                    <Box sx={{ ml: 'auto', mr: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Chip size="small" label={`Released: ${formattedDate}`} color="primary" variant="outlined" />
                        <Chip size="small" label={`${subjects} subjects`} color="info" variant="outlined" />
                        <Chip size="small" label={`${sessions} sessions`} color="info" variant="outlined" />
                    </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ bgcolor: 'action.hover', p: 2 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {/* Data Objects Box */}
                        <Paper variant="outlined" sx={{ p: 2 }}>
                            <Typography
                                variant="subtitle2"
                                fontWeight="bold"
                                color="primary.main"
                                ref={(el) => {
                                    if (typeof ref === 'object' && !!ref?.current && !!ref.current[index]) {
                                        ref.current[index].dataRef = el;
                                    }
                                }}
                            >
                                Data
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                                The following data objects are published as part of this release.
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                                {sets.length === 0 && (
                                    <Typography variant="body2" color="warning.main">
                                        No data objects
                                    </Typography>
                                )}
                                {(sets || []).map(({ _id, datatype, datatype_tags }, setIdx) => (
                                    <Box key={_id || setIdx} sx={{ mb: 1.5 }}>
                                        <Datatype
                                            supportsGroupAnalysis={datatype?.groupAnalysis || false}
                                            datatypeTags={datatype_tags || []}
                                            name={datatype?.name || ''}
                                            annotations={[]}
                                            displayMode="single-line-all"
                                        />
                                        {datatype?.desc && (
                                            <ExpandableText variant="caption" color="text.secondary" noOfLines={3}>
                                                {datatype.desc}
                                            </ExpandableText>
                                        )}
                                    </Box>
                                ))}
                            </Box>
                        </Paper>

                        {/* Preprocessing Apps Box */}
                        <Paper variant="outlined" sx={{ p: 2 }}>
                            <Typography
                                variant="subtitle2"
                                fontWeight="bold"
                                color="primary.main"
                                ref={(el) => {
                                    if (typeof ref === 'object' && !!ref?.current && !!ref.current[index]) {
                                        ref.current[index].preprocessingRef = el;
                                    }
                                }}
                            >
                                Preprocessing
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                                The following Apps were used to generate the data in this release.
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                                {apps.length === 0 && (
                                    <Typography variant="body2" color="warning.main">
                                        No apps
                                    </Typography>
                                )}
                                {apps.map(({ _id, task, app }) => (
                                    <Paper variant="outlined" key={_id} sx={{ p: 1.5, mb: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Avatar src={(app as IApp)?.avatar} sx={{ width: 32, height: 32 }} />
                                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                            <MuiLink
                                                href={`https://github.com/${(app as IApp)?.github}/tree/${(app as IApp)?.github_branch}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                variant="subtitle2"
                                                fontWeight="bold"
                                                color="primary.main"
                                                underline="hover"
                                            >
                                                {task?.name || (app as IApp)?.name || 'App'}
                                            </MuiLink>
                                            <Citation doi={(app as IApp)?.doi || ''} />
                                        </Box>
                                        <Box sx={{ width: 40, flexShrink: 0 }}>
                                            <CopyButtonCitation doi={(app as IApp)?.doi || ''} />
                                        </Box>
                                    </Paper>
                                ))}
                            </Box>
                        </Paper>

                        {/* Analysis Box */}
                        <Paper variant="outlined" sx={{ p: 2 }}>
                            <Typography
                                variant="subtitle2"
                                fontWeight="bold"
                                color="primary.main"
                                ref={(el) => {
                                    if (typeof ref === 'object' && !!ref?.current && !!ref.current[index]) {
                                        ref.current[index].analysisRef = el;
                                    }
                                }}
                            >
                                Analysis
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                                The following jupyter notebook was used to perform an analysis of the data
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                                <Typography variant="body2" color="warning.main">
                                    No notebook
                                </Typography>
                            </Box>
                        </Paper>
                    </Box>
                </AccordionDetails>
            </Accordion>
        </Paper>
    );
});

export default Ref;
