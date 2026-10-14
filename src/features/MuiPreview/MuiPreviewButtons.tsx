import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined';
import { Button, ButtonGroup, Fab, IconButton, Stack, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useState } from 'react';
import { paletteColors } from './muiPreviewColors';
import MuiPreviewSection, { MuiPreviewLabel, MuiPreviewRow } from './MuiPreviewSection';

const buttonColors = [...paletteColors, 'inherit'] as const;
const iconButtonColors = ['default', ...paletteColors, 'inherit'] as const;
const buttonVariants = ['text', 'contained', 'outlined'] as const;

function MuiPreviewButtons() {
    const [alignment, setAlignment] = useState<string | null>('bold');
    const [formats, setFormats] = useState<string[]>(['bold']);

    return (
        <MuiPreviewSection id="buttons" title="Buttons">
            {buttonVariants.map((variant) => (
                <Stack key={variant} spacing={1}>
                    <MuiPreviewLabel>{variant}</MuiPreviewLabel>
                    <MuiPreviewRow>
                        {buttonColors.map((color) => (
                            <Button key={color} variant={variant} color={color}>
                                {color}
                            </Button>
                        ))}
                        <Button variant={variant} disabled>
                            disabled
                        </Button>
                        <Button variant={variant} loading>
                            loading
                        </Button>
                    </MuiPreviewRow>
                </Stack>
            ))}

            <MuiPreviewLabel>size and icons</MuiPreviewLabel>
            <MuiPreviewRow>
                <Button size="small" variant="contained">
                    small
                </Button>
                <Button size="medium" variant="contained">
                    medium
                </Button>
                <Button size="large" variant="contained">
                    large
                </Button>
                <Button variant="contained" disableElevation>
                    no elevation
                </Button>
                <Button variant="contained" startIcon={<AddIcon />}>
                    start
                </Button>
                <Button variant="outlined" endIcon={<DeleteIcon />}>
                    end
                </Button>
            </MuiPreviewRow>

            <MuiPreviewLabel>IconButton</MuiPreviewLabel>
            <MuiPreviewRow>
                {iconButtonColors.map((color) => (
                    <IconButton key={color} color={color} aria-label={color}>
                        <FavoriteIcon />
                    </IconButton>
                ))}
                <IconButton size="small" aria-label="small">
                    <FavoriteIcon fontSize="small" />
                </IconButton>
                <IconButton size="large" aria-label="large">
                    <FavoriteIcon />
                </IconButton>
                <IconButton disabled aria-label="disabled">
                    <FavoriteIcon />
                </IconButton>
                <IconButton loading aria-label="loading">
                    <FavoriteIcon />
                </IconButton>
            </MuiPreviewRow>

            <MuiPreviewLabel>ButtonGroup</MuiPreviewLabel>
            <MuiPreviewRow>
                {buttonVariants.map((variant) => (
                    <ButtonGroup key={variant} variant={variant}>
                        <Button>One</Button>
                        <Button>Two</Button>
                        <Button>Three</Button>
                    </ButtonGroup>
                ))}
                <ButtonGroup variant="contained" color="secondary" size="small">
                    <Button>Small</Button>
                    <Button>Group</Button>
                </ButtonGroup>
                <ButtonGroup orientation="vertical" variant="outlined">
                    <Button>Top</Button>
                    <Button>Middle</Button>
                    <Button>Bottom</Button>
                </ButtonGroup>
                <ButtonGroup disabled variant="contained">
                    <Button>Disabled</Button>
                    <Button>Group</Button>
                </ButtonGroup>
            </MuiPreviewRow>

            <MuiPreviewLabel>Fab</MuiPreviewLabel>
            <MuiPreviewRow>
                {paletteColors.map((color) => (
                    <Fab key={color} color={color} aria-label={color}>
                        <AddIcon />
                    </Fab>
                ))}
                <Fab size="small" color="primary" aria-label="small">
                    <AddIcon />
                </Fab>
                <Fab size="medium" color="primary" aria-label="medium">
                    <AddIcon />
                </Fab>
                <Fab size="large" color="primary" aria-label="large">
                    <AddIcon />
                </Fab>
                <Fab variant="extended" color="primary">
                    <AddIcon sx={{ mr: 1 }} />
                    Extended
                </Fab>
                <Fab disabled aria-label="disabled">
                    <AddIcon />
                </Fab>
            </MuiPreviewRow>

            <MuiPreviewLabel>ToggleButton</MuiPreviewLabel>
            <MuiPreviewRow>
                <ToggleButtonGroup
                    exclusive
                    value={alignment}
                    onChange={(_event, next: string | null) => setAlignment(next)}
                >
                    <ToggleButton value="bold" aria-label="bold">
                        <FormatBoldIcon />
                    </ToggleButton>
                    <ToggleButton value="italic" aria-label="italic">
                        <FormatItalicIcon />
                    </ToggleButton>
                    <ToggleButton value="underlined" aria-label="underlined">
                        <FormatUnderlinedIcon />
                    </ToggleButton>
                </ToggleButtonGroup>
                <ToggleButtonGroup
                    value={formats}
                    color="primary"
                    onChange={(_event, next: string[]) => setFormats(next)}
                >
                    <ToggleButton value="bold">Bold</ToggleButton>
                    <ToggleButton value="italic">Italic</ToggleButton>
                    <ToggleButton value="underlined">Underlined</ToggleButton>
                </ToggleButtonGroup>
                <ToggleButtonGroup size="small" value="a" exclusive>
                    <ToggleButton value="a">Small</ToggleButton>
                    <ToggleButton value="b">A</ToggleButton>
                </ToggleButtonGroup>
                <ToggleButtonGroup size="large" color="secondary" value="a" exclusive>
                    <ToggleButton value="a">Large</ToggleButton>
                    <ToggleButton value="b">B</ToggleButton>
                </ToggleButtonGroup>
                <ToggleButton value="off" disabled>
                    Disabled
                </ToggleButton>
                <ToggleButton value="on" selected color="error">
                    Selected
                </ToggleButton>
            </MuiPreviewRow>
        </MuiPreviewSection>
    );
}

export default MuiPreviewButtons;
