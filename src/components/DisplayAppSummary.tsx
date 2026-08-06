import AppIODiagram from '@/features/Apps/components/AppIODiagram';
import { IApp } from '@/models/App.model';
import { Accordion, AccordionDetails, AccordionSummary, Box, Chip, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import AvatarBrainlife from './AvatarBrainlife';
import ExpandableText from './ExpandableText';

function DisplayAppSummary({ app, defaultExpanded = false }: { app: IApp; defaultExpanded?: boolean }) {
    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ display: 'flex', marginY: 2 }}>
                <AvatarBrainlife
                    {...app}
                    avatarProps={{
                        variant: 'rounded',
                        sx: { marginRight: 2, width: 50, height: 50 },
                    }}
                />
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
                    variant="outlined"
                    elevation={2}
                >
                    <AccordionSummary expandIcon={<ChevronDown />} sx={{ minHeight: '0px' }}>
                        <Typography variant="body2">View App's Inputs and Outputs</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <AppIODiagram app={app} />
                    </AccordionDetails>
                </Accordion>
            </Box>
        </Box>
    );
}

export default DisplayAppSummary;
