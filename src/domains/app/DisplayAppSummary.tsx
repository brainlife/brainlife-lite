import AppIODiagram from '@/domains/app/AppIODiagram';
import { IApp } from '@/domains/app/App.model';
import { Accordion, AccordionDetails, AccordionSummary, Box, Chip, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import AvatarBrainlife from '@/components/Avatar/AvatarBrainlife';
import ExpandableText from '@/components/ExpandableText';

function DisplayAppSummary({
    app,
    defaultExpanded = false,
    outputAnnotations = [],
}: {
    app: IApp;
    defaultExpanded?: boolean;
    outputAnnotations?: string[];
}) {
    const [ioExpanded, setIoExpanded] = useState(defaultExpanded);

    useEffect(() => {
        if (outputAnnotations.length > 0) {
            setIoExpanded(true);
        }
    }, [outputAnnotations.length]);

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
                    expanded={ioExpanded}
                    variant="paper"
                    onChange={(_event, expanded) => setIoExpanded(expanded)}
                >
                    <AccordionSummary expandIcon={<ChevronDown />} sx={{ minHeight: '0px' }}>
                        <Typography variant="body2">View App's Inputs and Outputs</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <AppIODiagram app={app} annotations={outputAnnotations} />
                    </AccordionDetails>
                </Accordion>
            </Box>
        </Box>
    );
}

export default DisplayAppSummary;
