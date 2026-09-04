import AgentMarkdown from '@/components/Markdown/AgentMarkdown';
import { Box, Typography } from '@mui/material';
import { IMessage } from '../contexts/AssistantContext.types';
import { useAssistantContext } from '../contexts/AssistantContext';
import MessageFeedback from './MessageFeedback';

const PANEL_LINK_PREFIX = 'panel://';

function TextMessage({ message }: { message: IMessage }) {
    const { focusPanel } = useAssistantContext();

    if (message.author === 'AGENT') {
        const handleLinkClick = (href: string, event: React.MouseEvent<HTMLElement>) => {
            if (href.startsWith(PANEL_LINK_PREFIX)) {
                event.preventDefault();
                focusPanel(href.slice(PANEL_LINK_PREFIX.length));
            }
        };

        return (
            <Box>
                <AgentMarkdown
                    markdown={message.content}
                    onLinkClick={handleLinkClick}
                    provenance={typeof message.provenance === 'object' ? message.provenance : undefined}
                />
                <MessageFeedback message={message} />
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Typography
                sx={{
                    backgroundColor: 'primary.main',
                    color: 'white',
                    padding: '10px 18px',
                    borderRadius: '20px',
                    maxWidth: '60%',
                }}
                variant="body1"
            >
                {message.content}
            </Typography>
        </Box>
    );
}

export default TextMessage;
