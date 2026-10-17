import { Accordion, AccordionDetails, AccordionSummary, Box, Link, Paper, Typography } from '@mui/material';
import StatusButtons from './CardLatestUpdatesButtons';
import { IRecentUpdate } from '../hooks/useRecentTaskUpdates';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { buildPipelinePath } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';

function CardLatestUpdatesItem({ update }: { update: IRecentUpdate }) {
    const [isExpanded, setIsExpanded] = useState(true);
    const navigate = useNavigate();

    const handleProjectClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        navigate(`/projects/${update.projectId}`);
    };

    const handleRuleClick = (projectId: string | undefined, ruleId: string | undefined) => {
        if (!projectId || !ruleId) return;
        navigate(buildPipelinePath(projectId, { ruleId }));
    };

    if (update.children && update.children.length > 0) {
        return (
            <Accordion
                disableGutters
                elevation={0}
                expanded={isExpanded}
                onChange={() => setIsExpanded(!isExpanded)}
                sx={{
                    mb: 1,
                    bgcolor: 'surfaceMuted',
                    borderRadius: 1,
                    overflow: 'hidden',
                    '&:before': { display: 'none' },
                }}
            >
                <AccordionSummary
                    expandIcon={<ChevronDown size={18} />}
                    sx={{
                        minHeight: 48,
                        px: 2,
                        bgcolor: 'transparent',
                        '&.Mui-expanded': { minHeight: 48 },
                        '&:hover': { bgcolor: 'transparent' },
                    }}
                >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography
                                variant="body2"
                                sx={{
                                    flex: 1,
                                    cursor: 'pointer',
                                    '&:hover': { textDecoration: 'underline' },
                                }}
                                onClick={() => handleRuleClick(update.projectId, update.ruleId)}
                            >
                                {update.name || 'Untitled'} ({update.children.length})
                            </Typography>
                            <Link
                                variant="body2"
                                color="text.secondary"
                                sx={{ fontSize: '12px', cursor: 'pointer' }}
                                underline="hover"
                                onClick={handleProjectClick}
                            >
                                {update.projectName}
                            </Link>
                        </Box>
                    </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ px: 1.5, pt: 0, pb: 1.5 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {update.children.map((child, idx) => (
                            <Box
                                key={idx}
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    px: 1.5,
                                    py: 0.75,
                                    bgcolor: 'background.paper',
                                    borderRadius: 1,
                                    minHeight: 45,
                                }}
                            >
                                <Typography
                                    variant="body2"
                                    color="text.primary"
                                    sx={{
                                        cursor: 'pointer',
                                        wordBreak: 'break-word',
                                        '&:hover': { textDecoration: 'underline' },
                                    }}
                                    onClick={() => handleRuleClick(child.projectId, child.ruleId)}
                                >
                                    {child.name || 'Untitled'}
                                </Typography>
                                <StatusButtons
                                    statusCounts={child.updates}
                                    projectId={child.projectId}
                                    ruleName={child.name}
                                />
                            </Box>
                        ))}
                    </Box>
                </AccordionDetails>
            </Accordion>
        );
    }

    return (
        <Paper
            elevation={0}
            sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                pl: 2,
                pr: 3,
                bgcolor: 'background.paper',
            }}
        >
            <Box>
                <Typography
                    variant="body2"
                    color="text.primary"
                    sx={{
                        cursor: update.type === 'RULE' ? 'pointer' : 'default',
                        display: 'block',
                        '&:hover': { textDecoration: update.type === 'RULE' ? 'underline' : 'none' },
                    }}
                    className="line-clamp-1"
                    onClick={() => handleRuleClick(update.projectId, update.ruleId)}
                >
                    {update.name || 'Untitled'}
                </Typography>
                <Link
                    component="button"
                    variant="body2"
                    color="text.secondary"
                    sx={{
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'block',
                        textAlign: 'left',
                        border: 'none',
                        background: 'none',
                        padding: 0,
                    }}
                    className="line-clamp-1"
                    underline="hover"
                    onClick={handleProjectClick}
                >
                    {update.projectName}
                </Link>
            </Box>
            <Box sx={{ ml: 1 }}>
                <StatusButtons statusCounts={update.updates} projectId={update.projectId} ruleName={update.name} />
            </Box>
        </Paper>
    );
}

export default CardLatestUpdatesItem;
