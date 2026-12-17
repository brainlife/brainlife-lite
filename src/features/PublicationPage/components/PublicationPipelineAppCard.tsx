import { IApp } from '@/domains/app/App.model';
import { Box } from '@mui/material';
import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import * as styles from '@/features/PublicationPage/Pub2/components/PublicationPagePub2.consts';

function PublicationPipelineAppCard({ app }: { app: IApp }) {
    const [isHovered, setIsHovered] = useState(false);
    const description = app.desc_override || app.desc;

    return (
        <Box
            component="a"
            href={`/apps/${app._id}`}
            target="_blank"
            rel="noopener noreferrer"
            sx={styles.pipelineAppCardSx}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {app.avatar ? (
                <Box component="img" src={app.avatar} alt={app.name} sx={styles.pipelineAppAvatarSx} />
            ) : (
                <Box sx={styles.pipelineAppAvatarFallbackSx}>{app.name?.slice(0, 1) || 'A'}</Box>
            )}
            <Box>
                <Box sx={styles.pipelineAppNameSx}>{app.name}</Box>
                {!!description && (
                    <Box sx={styles.pipelineAppDescriptionSx}>
                        {description.slice(0, 120)}
                        {description.length > 120 ? '…' : ''}
                    </Box>
                )}
                {!!app.doi && <Box sx={styles.pipelineAppDoiSx}>{app.doi}</Box>}
            </Box>
            <Box
                component={ExternalLink}
                size={14}
                sx={[styles.pipelineAppLinkIconSx, isHovered && styles.pipelineAppLinkIconHoveredSx]}
            />
        </Box>
    );
}

export default PublicationPipelineAppCard;
