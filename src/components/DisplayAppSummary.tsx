import { IApp, IDataType } from '@/models/App.model';
import { Accordion, AccordionDetails, AccordionSummary, Avatar, Box, Chip, Typography } from '@mui/material';
import Datatype from './Datatype';
import { ChevronDown } from 'lucide-react';

function DisplayAppSummary({ app, defaultExpanded = false }: { app: IApp; defaultExpanded?: boolean }) {
    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ display: 'flex', marginY: 2 }}>
                <Avatar src={app.avatar} sx={{ marginRight: 2, width: 60, height: 60 }} />
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="h6">
                        {app.name}
                        {app?.github && (
                            <Chip size="small" sx={{ marginLeft: 1, borderRadius: '4px' }} label={app?.github}></Chip>
                        )}
                        {app?.github_branch && (
                            <Chip size="small" sx={{ marginLeft: 1, borderRadius: '4px' }} label={app?.github_branch} />
                        )}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {app.desc}
                    </Typography>
                </Box>
            </Box>

            <Box>
                <Accordion sx={{ width: '100%', my: 2 }} elevation={2} defaultExpanded={defaultExpanded}>
                    <AccordionSummary expandIcon={<ChevronDown />}>
                        <Typography variant="body2">App Inputs and Outputs</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: 'auto auto',
                                gap: 2,
                                padding: '0.5rem',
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
                                        size="md"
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
                                        size="md"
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
