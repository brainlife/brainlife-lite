import { IApp } from '@/models/App.model';
import { Avatar, Box, Chip, Typography } from '@mui/material';
import { useState } from 'react';
import AddRuleModalConfigureRuleForm from './AddRuleModalConfigureRuleForm';

// Simple expandable text component for Material UI
function ExpandableTextMui({ text, maxLines = 1 }: { text: string; maxLines?: number }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [shouldShowExpand, setShouldShowExpand] = useState(false);

    return (
        <Box>
            <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                    display: '-webkit-box',
                    WebkitLineClamp: isExpanded ? 'none' : maxLines,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    lineHeight: 1.4,
                }}
                ref={(el) => {
                    if (el && !shouldShowExpand) {
                        const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
                        const maxHeight = lineHeight * maxLines;
                        setShouldShowExpand(el.scrollHeight > maxHeight);
                    }
                }}
            >
                {text}
            </Typography>
            {shouldShowExpand && (
                <Typography
                    variant="caption"
                    color="primary"
                    sx={{ cursor: 'pointer', fontSize: '0.75rem' }}
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    {isExpanded ? 'show less' : 'show more'}
                </Typography>
            )}
        </Box>
    );
}

function AddRuleModalConfigureRuleMui({
    onBack,
    selectedApp,
    onClose,
}: {
    onBack: () => void;
    selectedApp: IApp;
    onClose: () => void;
}) {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 3 }}>
                <Avatar src={selectedApp.avatar} sx={{ width: 50, height: 50, mr: 2 }} />
                <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                        <Typography variant="h6" component="h2">
                            {selectedApp?.name || ''}
                        </Typography>
                        {selectedApp?.github && <Chip label={selectedApp.github} size="small" variant="outlined" />}
                        {selectedApp?.github_branch && (
                            <Chip label={selectedApp.github_branch} size="small" variant="outlined" />
                        )}
                    </Box>
                    <ExpandableTextMui
                        text={selectedApp?.desc_override || selectedApp?.desc || 'No description'}
                        maxLines={1}
                    />
                </Box>
            </Box>

            <Box sx={{ flex: 1, overflow: 'hidden' }}>
                <AddRuleModalConfigureRuleForm selectedApp={selectedApp} onBack={onBack} onClose={onClose} />
            </Box>
        </Box>
    );
}

export default AddRuleModalConfigureRuleMui;
