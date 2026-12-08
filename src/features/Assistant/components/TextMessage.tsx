import AgentMarkdown from '@/components/Markdown/AgentMarkdown';
import { Box, Typography } from '@mui/material';
import { IMessage } from '../contexts/AssistantContext.types';
import { useAssistantContext } from '../contexts/useAssistantContext';
import MessageFeedback from './MessageFeedback';
import UserBubble from './UserBubble';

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
                    markdown={message.content as string}
                    onLinkClick={handleLinkClick}
                    provenance={typeof message.provenance === 'object' ? message.provenance : undefined}
                />
                <MessageFeedback message={message} />
            </Box>
        );
    }

    return (
        <UserBubble>
            <Typography variant="body1">{message.content as string}</Typography>
        </UserBubble>
    );
}

export default TextMessage;
