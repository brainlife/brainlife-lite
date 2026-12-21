import { IPublicationGroupVideo } from '@/domains/publication/Publication.model';
import { Box } from '@mui/material';
import * as hero from '@/features/PublicationPage/components/PublicationPageHero.consts';
import * as styles from './PublicationPagePub2.consts';

interface PublicationPagePub2MoviesProps {
    playlistVideos: IPublicationGroupVideo[];
    activeGroupTab: number;
    activePlaylistVideoIndex: number;
    playlistVideoError: boolean;
    onPlaylistVideoSelect: (index: number) => void;
    onPlaylistVideoError: () => void;
}

function PublicationPagePub2Movies({
    playlistVideos,
    activeGroupTab,
    activePlaylistVideoIndex,
    playlistVideoError,
    onPlaylistVideoSelect,
    onPlaylistVideoError,
}: PublicationPagePub2MoviesProps) {
    const nextVideoIndex = (activePlaylistVideoIndex + 1) % playlistVideos.length;

    return (
        <Box component="section" sx={hero.contentSectionSx}>
            <Box sx={hero.contentSectionHeaderSx}>
                <Box component="h3" sx={styles.sectionTitleSx}>
                    Movies
                </Box>
            </Box>
            <Box sx={styles.videoPlaylistPaneSx}>
                {playlistVideoError ? (
                    <Box sx={styles.videoPlaylistErrorSx}>
                        <span>This video format could not be played in your browser.</span>
                        {playlistVideos.length > 1 && (
                            <Box
                                component="button"
                                type="button"
                                sx={styles.videoPlaylistButtonSx}
                                onClick={() => onPlaylistVideoSelect(nextVideoIndex)}
                            >
                                Skip to next
                            </Box>
                        )}
                    </Box>
                ) : (
                    <Box
                        component="video"
                        key={`${activeGroupTab}-${activePlaylistVideoIndex}`}
                        sx={styles.videoPlaylistPlayerSx}
                        autoPlay
                        controls
                        muted
                        playsInline
                        preload="metadata"
                        onEnded={() => onPlaylistVideoSelect(nextVideoIndex)}
                        onError={onPlaylistVideoError}
                    >
                        <source src={playlistVideos[activePlaylistVideoIndex]?.url} />
                    </Box>
                )}
                {playlistVideos.length > 1 && (
                    <Box sx={styles.videoPlaylistControlsSx}>
                        {playlistVideos.map((movie, index) => (
                            <Box
                                component="button"
                                key={`${movie.url}-${index}`}
                                type="button"
                                sx={[
                                    styles.videoPlaylistButtonSx,
                                    index === activePlaylistVideoIndex && styles.videoPlaylistButtonActiveSx,
                                ]}
                                onClick={() => onPlaylistVideoSelect(index)}
                            >
                                {movie.title || `Movie ${index + 1}`}
                            </Box>
                        ))}
                    </Box>
                )}
            </Box>
        </Box>
    );
}

export default PublicationPagePub2Movies;
