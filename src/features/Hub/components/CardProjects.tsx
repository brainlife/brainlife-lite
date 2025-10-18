import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import ExpandableText from '@/components/ExpandableText';
import {
    Box,
    Chip,
    Divider,
    Icon,
    Link,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Paper,
    Typography,
} from '@mui/material';
import { FolderIcon, Globe } from 'lucide-react';

function CardProjects() {
    return (
        <Paper
            sx={{
                padding: '1rem',
                borderTop: '4px solid',
                borderTopColor: 'primary.main',
                boxSizing: 'border-box',
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center' }} mb={2}>
                <Icon
                    sx={{
                        marginRight: '8px',
                        bgcolor: 'secondary.light',
                        padding: '4px',
                        borderRadius: '4px',
                    }}
                >
                    <FolderIcon size={20} />
                </Icon>
                <Typography variant="h6">Projects</Typography>
            </Box>
            <Divider />
            <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: '180px 1fr', overflow: 'hidden', height: '100%' }}>
                    <List sx={{ overflowY: 'auto', mr: 0.5, backgroundColor: 'grey.50' }} className="sleek-scrollbar">
                        <ListItem disablePadding sx={{ borderLeft: '4px solid', borderLeftColor: 'primary.main' }}>
                            <ListItemButton>
                                <ListItemText slotProps={{ primary: { variant: 'body2' } }} primary="NKI" />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton>
                                <ListItemText slotProps={{ primary: { variant: 'body2' } }} primary="O3D" />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton>
                                <ListItemText
                                    slotProps={{ primary: { variant: 'body2' } }}
                                    primary="Phenomics LA5c Study"
                                />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton>
                                <ListItemText slotProps={{ primary: { variant: 'body2' } }} primary="IXI" />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton>
                                <ListItemText
                                    slotProps={{ primary: { variant: 'body2' } }}
                                    primary="Human Olfactory Atlases"
                                />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton>
                                <ListItemText
                                    slotProps={{ primary: { variant: 'body2' } }}
                                    primary="Information eXtraction from Images"
                                />
                            </ListItemButton>
                        </ListItem>
                    </List>
                    <Box
                        sx={{
                            overflowY: 'auto',
                            padding: '1rem',
                        }}
                        className="sleek-scrollbar"
                    >
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    width: '100%',
                                    alignItems: 'flex-start',
                                }}
                            >
                                <Link
                                    component={Typography}
                                    variant="h6"
                                    underline="hover"
                                    sx={{ cursor: 'pointer', display: 'inline-block' }}
                                >
                                    Phenomics LA5c Study
                                </Link>
                                <Typography variant="caption" color="text.secondary">
                                    Updated Yesterday
                                </Typography>
                            </Box>

                            <ExpandableText
                                variant="body2"
                                noOfLines={2}
                                sx={{ wordBreak: 'break-word', color: 'grey' }}
                            >
                                Enhanced Nathan Kline Institute Rockland Sample - Hosted by INDIs
                            </ExpandableText>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }} my={1}>
                                <Typography variant="body2">253 Data Objects</Typography>
                                <Typography variant="body2">110 Subjects</Typography>
                            </Box>
                            <Box my={1}>
                                <Chip
                                    size="small"
                                    label="Public"
                                    icon={<Globe size={16} />}
                                    color="primary"
                                    variant="filled"
                                />
                            </Box>
                            <Box>
                                <Typography variant="body1" mt={1}>
                                    Admins
                                </Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
                                    <AvatarProfileProjectUser userId="2839" showUsername={false} />
                                    <AvatarProfileProjectUser userId="2389" showUsername={false} />
                                    <AvatarProfileProjectUser userId="4567" showUsername={false} />
                                    <AvatarProfileProjectUser userId="1234" showUsername={false} />
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Paper>
    );
}

export default CardProjects;
