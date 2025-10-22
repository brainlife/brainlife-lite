import { IApp, IDataType } from '@/models/App.model';
import { Accordion, AccordionDetails, AccordionSummary, Avatar, Box, Chip, Typography } from '@mui/material';
import Datatype from './Datatype';
import { ChevronDown } from 'lucide-react';
import ExpandableText from './ExpandableText';

function DisplayAppSummary({ app, defaultExpanded = false }: { app: IApp; defaultExpanded?: boolean }) {
    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ display: 'flex', marginY: 2 }}>
                <Avatar src={app.avatar} sx={{ marginRight: 2, width: 50, height: 50 }} />
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Box>
                        <Typography variant="body1" sx={{ display: 'inline' }}>
                            {app.name}
                        </Typography>
                        {app?.github && (
                            <Chip size="small" sx={{ marginLeft: 1, borderRadius: '4px' }} label={app?.github} />
                        )}
                        {app?.github_branch && (
                            <Chip size="small" sx={{ marginLeft: 1, borderRadius: '4px' }} label={app?.github_branch} />
                        )}
                    </Box>
                    <ExpandableText variant="body2" color="text.secondary">
                        {app.desc}
                    </ExpandableText>
                </Box>
            </Box>

            <Box>
                <Accordion
                    slotProps={{ transition: { unmountOnExit: true } }}
                    disableGutters
                    sx={{ minHeight: '0px' }}
                    defaultExpanded={defaultExpanded}
                    variant="elevation"
                    elevation={2}
                >
                    <AccordionSummary expandIcon={<ChevronDown />} sx={{ minHeight: '0px' }}>
                        <Typography variant="body2">App Inputs and Outputs</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: 'auto auto',
                                gap: 1,
                                width: '100%',
                            }}
                        >
                            <Box>
                                <Typography>Inputs</Typography>
                                {app.inputs.length === 0 && (
                                    <Typography variant="body2" color="warning">
                                        No inputs
                                    </Typography>
                                )}
                                {app.inputs.map((input) => (
                                    <Datatype
                                        key={input.id}
                                        size="sm"
                                        optional={input.optional}
                                        name={(input.datatype as IDataType)?.name || ''}
                                        datatypeTags={input.datatype_tags ?? []}
                                        useShortName
                                        displayMode="single-line-all"
                                        annotations={[]}
                                    />
                                ))}
                            </Box>
                            <Box>
                                <Typography>Outputs</Typography>
                                {app.outputs.length === 0 && (
                                    <Typography variant="body2" color="warning">
                                        No outputs
                                    </Typography>
                                )}
                                {app.outputs.map((output) => (
                                    <Datatype
                                        key={output.id}
                                        size="sm"
                                        name={(output.datatype as IDataType)?.name || ''}
                                        datatypeTags={output.datatype_tags ?? []}
                                        useShortName
                                        displayMode="single-line-all"
                                        annotations={[]}
                                    />
                                ))}
                            </Box>
                        </Box>
                    </AccordionDetails>
                </Accordion>
            </Box>
        </Box>
    );
}

export default DisplayAppSummary;
