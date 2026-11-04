import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
    Accordion,
    AccordionActions,
    AccordionDetails,
    AccordionSummary,
    Box,
    Button,
    Card,
    CardActions,
    CardContent,
    CardHeader,
    Collapse,
    Fade,
    Grid,
    Grow,
    ImageList,
    ImageListItem,
    Paper,
    Slide,
    Stack,
    Typography,
    Zoom,
} from '@mui/material';
import { useState } from 'react';
import MuiPreviewSection, { MuiPreviewLabel, MuiPreviewRow } from './MuiPreviewSection';

const elevations = [0, 1, 2, 3, 4, 8, 12, 16, 24] as const;
const tiles = ['primary.main', 'secondary.main', 'success.main', 'error.main', 'info.main', 'warning.main'] as const;

function MuiPreviewSurfaces() {
    const [expanded, setExpanded] = useState<string | false>('one');
    const [showTransitions, setShowTransitions] = useState(true);

    return (
        <MuiPreviewSection id="surfaces" title="Surfaces">
            <MuiPreviewLabel>Paper</MuiPreviewLabel>
            <MuiPreviewRow>
                {elevations.map((elevation) => (
                    <Paper
                        key={elevation}
                        elevation={elevation}
                        sx={{ width: 88, height: 72, display: 'grid', placeItems: 'center' }}
                    >
                        <Typography variant="caption">{elevation}</Typography>
                    </Paper>
                ))}
                <Paper variant="outlined" sx={{ width: 88, height: 72, display: 'grid', placeItems: 'center' }}>
                    <Typography variant="caption">outlined</Typography>
                </Paper>
            </MuiPreviewRow>

            <MuiPreviewLabel>Card</MuiPreviewLabel>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <Card sx={{ maxWidth: 360 }}>
                    <CardHeader title="Elevation" subheader="Default card" />
                    <Box sx={{ height: 80, bgcolor: 'surfaceMuted' }} />
                    <CardContent>
                        <Typography variant="body2" color="text.secondary">
                            Card content on the paper surface.
                        </Typography>
                    </CardContent>
                    <CardActions>
                        <Button size="small">Action</Button>
                        <Button size="small" variant="contained">
                            Contained
                        </Button>
                    </CardActions>
                </Card>
                <Card variant="outlined" sx={{ maxWidth: 360 }}>
                    <CardHeader title="Outlined" subheader="variant=outlined" />
                    <CardContent>
                        <Typography variant="body2" color="text.secondary">
                            Outlined card with no elevation.
                        </Typography>
                    </CardContent>
                    <CardActions>
                        <Button size="small">Cancel</Button>
                        <Button size="small" color="error">
                            Remove
                        </Button>
                    </CardActions>
                </Card>
            </Stack>

            <MuiPreviewLabel>Accordion</MuiPreviewLabel>
            {(['one', 'two'] as const).map((panel, index) => (
                <Accordion
                    key={panel}
                    expanded={expanded === panel}
                    onChange={(_event, isExpanded) => setExpanded(isExpanded ? panel : false)}
                >
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography>Panel {index + 1}</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Typography variant="body2">Details for panel {index + 1}.</Typography>
                    </AccordionDetails>
                    {index === 0 && (
                        <AccordionActions>
                            <Button size="small">Cancel</Button>
                            <Button size="small" variant="contained">
                                Save
                            </Button>
                        </AccordionActions>
                    )}
                </Accordion>
            ))}
            <Accordion disabled>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography>Disabled</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <Typography>Hidden</Typography>
                </AccordionDetails>
            </Accordion>

            <MuiPreviewLabel>ImageList</MuiPreviewLabel>
            <ImageList cols={3} gap={8} sx={{ width: 360, height: 180 }}>
                {tiles.map((color) => (
                    <ImageListItem key={color}>
                        <Box sx={{ height: 80, bgcolor: color }} />
                    </ImageListItem>
                ))}
            </ImageList>
            <ImageList variant="woven" cols={3} gap={8} sx={{ width: 360 }}>
                {tiles.map((color) => (
                    <ImageListItem key={`woven-${color}`}>
                        <Box sx={{ height: 72, bgcolor: color }} />
                    </ImageListItem>
                ))}
            </ImageList>
            <ImageList variant="masonry" cols={3} gap={8} sx={{ width: 360 }}>
                {tiles.map((color, index) => (
                    <ImageListItem key={`masonry-${color}`}>
                        <Box sx={{ height: 48 + index * 16, bgcolor: color }} />
                    </ImageListItem>
                ))}
            </ImageList>

            <MuiPreviewLabel>Grid</MuiPreviewLabel>
            <Grid container spacing={2}>
                {[0, 1, 2].map((item) => (
                    <Grid key={item} size={{ xs: 12, md: 4 }}>
                        <Paper variant="outlined" sx={{ p: 2 }}>
                            <Typography variant="body2">Column {item + 1}</Typography>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            <MuiPreviewLabel>Transitions</MuiPreviewLabel>
            <Button size="small" variant="outlined" onClick={() => setShowTransitions((open) => !open)}>
                {showTransitions ? 'Hide' : 'Show'}
            </Button>
            <MuiPreviewRow>
                <Collapse in={showTransitions}>
                    <Paper sx={{ p: 2 }}>Collapse</Paper>
                </Collapse>
                <Fade in={showTransitions}>
                    <Paper sx={{ p: 2 }}>Fade</Paper>
                </Fade>
                <Grow in={showTransitions}>
                    <Paper sx={{ p: 2 }}>Grow</Paper>
                </Grow>
                <Zoom in={showTransitions}>
                    <Paper sx={{ p: 2 }}>Zoom</Paper>
                </Zoom>
                <Slide in={showTransitions} direction="up" mountOnEnter unmountOnExit>
                    <Paper sx={{ p: 2 }}>Slide</Paper>
                </Slide>
            </MuiPreviewRow>
        </MuiPreviewSection>
    );
}

export default MuiPreviewSurfaces;
