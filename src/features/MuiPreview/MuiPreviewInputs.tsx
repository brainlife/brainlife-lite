import SearchIcon from '@mui/icons-material/Search';
import {
    Autocomplete,
    Box,
    Checkbox,
    FormControl,
    FormControlLabel,
    FormGroup,
    FormHelperText,
    FormLabel,
    InputAdornment,
    InputLabel,
    MenuItem,
    NativeSelect,
    Radio,
    RadioGroup,
    Rating,
    Select,
    Slider,
    Stack,
    Switch,
    TextField,
} from '@mui/material';
import { paletteColors } from './muiPreviewColors';
import MuiPreviewSection, { MuiPreviewLabel, MuiPreviewRow } from './MuiPreviewSection';

const options = ['Alpha', 'Beta', 'Gamma', 'Delta'];
const textFieldVariants = ['outlined', 'filled', 'standard'] as const;
const controlColors = ['default', ...paletteColors] as const;

function MuiPreviewInputs() {
    return (
        <MuiPreviewSection id="inputs" title="Inputs">
            {textFieldVariants.map((variant) => (
                <Stack key={variant} spacing={1}>
                    <MuiPreviewLabel>{`TextField ${variant}`}</MuiPreviewLabel>
                    <MuiPreviewRow>
                        <TextField label="Label" variant={variant} defaultValue="Value" />
                        <TextField label="Small" variant={variant} size="small" defaultValue="Value" />
                        <TextField
                            label="Error"
                            variant={variant}
                            error
                            helperText="Helper text"
                            defaultValue="Invalid"
                        />
                        <TextField label="Disabled" variant={variant} disabled defaultValue="Value" />
                        <TextField label="Required" variant={variant} required />
                    </MuiPreviewRow>
                </Stack>
            ))}

            <MuiPreviewLabel>TextField color, multiline, adornment</MuiPreviewLabel>
            <MuiPreviewRow>
                {paletteColors.map((color) => (
                    <TextField key={color} label={color} color={color} defaultValue={color} />
                ))}
                <TextField label="Multiline" multiline minRows={2} defaultValue="Line one" />
                <TextField
                    label="Search"
                    placeholder="Search"
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon fontSize="small" />
                                </InputAdornment>
                            ),
                        },
                    }}
                />
                <TextField label="Password" type="password" defaultValue="secret" />
                <TextField label="Read only" defaultValue="Locked" slotProps={{ input: { readOnly: true } }} />
            </MuiPreviewRow>

            <MuiPreviewLabel>Select</MuiPreviewLabel>
            <MuiPreviewRow>
                {textFieldVariants.map((variant) => (
                    <FormControl key={variant} sx={{ minWidth: 160 }}>
                        <InputLabel id={`select-${variant}`}>{variant}</InputLabel>
                        <Select labelId={`select-${variant}`} label={variant} defaultValue="alpha" variant={variant}>
                            <MenuItem value="alpha">Alpha</MenuItem>
                            <MenuItem value="beta">Beta</MenuItem>
                            <MenuItem value="gamma">Gamma</MenuItem>
                        </Select>
                    </FormControl>
                ))}
                <FormControl sx={{ minWidth: 140 }} size="small">
                    <InputLabel id="select-small">Small</InputLabel>
                    <Select labelId="select-small" label="Small" defaultValue="alpha" size="small">
                        <MenuItem value="alpha">Alpha</MenuItem>
                        <MenuItem value="beta">Beta</MenuItem>
                    </Select>
                </FormControl>
                <FormControl sx={{ minWidth: 140 }} disabled>
                    <InputLabel id="select-disabled">Disabled</InputLabel>
                    <Select labelId="select-disabled" label="Disabled" defaultValue="alpha">
                        <MenuItem value="alpha">Alpha</MenuItem>
                    </Select>
                </FormControl>
                <FormControl error sx={{ minWidth: 140 }}>
                    <InputLabel id="select-error">Error</InputLabel>
                    <Select labelId="select-error" label="Error" defaultValue="alpha">
                        <MenuItem value="alpha">Alpha</MenuItem>
                    </Select>
                    <FormHelperText>Helper text</FormHelperText>
                </FormControl>
                <FormControl>
                    <InputLabel variant="standard" htmlFor="native-select">
                        Native
                    </InputLabel>
                    <NativeSelect inputProps={{ id: 'native-select' }} defaultValue="alpha">
                        <option value="alpha">Alpha</option>
                        <option value="beta">Beta</option>
                    </NativeSelect>
                </FormControl>
            </MuiPreviewRow>

            <MuiPreviewLabel>Autocomplete</MuiPreviewLabel>
            <MuiPreviewRow>
                <Autocomplete
                    options={options}
                    sx={{ width: 220 }}
                    renderInput={(params) => <TextField {...params} label="Single" />}
                />
                <Autocomplete
                    multiple
                    options={options}
                    defaultValue={['Alpha']}
                    sx={{ width: 280 }}
                    renderInput={(params) => <TextField {...params} label="Multiple" />}
                />
                <Autocomplete
                    options={options}
                    size="small"
                    sx={{ width: 200 }}
                    renderInput={(params) => <TextField {...params} label="Small" />}
                />
                <Autocomplete
                    options={options}
                    disabled
                    defaultValue="Alpha"
                    sx={{ width: 200 }}
                    renderInput={(params) => <TextField {...params} label="Disabled" />}
                />
            </MuiPreviewRow>

            <MuiPreviewLabel>Checkbox</MuiPreviewLabel>
            <MuiPreviewRow>
                {controlColors.map((color) => (
                    <FormControlLabel key={color} control={<Checkbox defaultChecked color={color} />} label={color} />
                ))}
                <FormControlLabel control={<Checkbox indeterminate />} label="indeterminate" />
                <FormControlLabel control={<Checkbox size="small" defaultChecked />} label="small" />
                <FormControlLabel control={<Checkbox disabled />} label="disabled" />
                <FormControlLabel control={<Checkbox defaultChecked disabled />} label="disabled checked" />
            </MuiPreviewRow>

            <MuiPreviewLabel>Radio</MuiPreviewLabel>
            <FormGroup>
                <FormLabel>Group</FormLabel>
                <RadioGroup defaultValue="a" row>
                    {controlColors.map((color) => (
                        <FormControlLabel key={color} value={color} control={<Radio color={color} />} label={color} />
                    ))}
                    <FormControlLabel value="disabled" control={<Radio disabled />} label="disabled" />
                    <FormControlLabel value="small" control={<Radio size="small" />} label="small" />
                </RadioGroup>
            </FormGroup>

            <MuiPreviewLabel>Switch</MuiPreviewLabel>
            <MuiPreviewRow>
                {controlColors.map((color) => (
                    <FormControlLabel key={color} control={<Switch defaultChecked color={color} />} label={color} />
                ))}
                <FormControlLabel control={<Switch size="small" defaultChecked />} label="small" />
                <FormControlLabel control={<Switch disabled />} label="disabled" />
                <FormControlLabel control={<Switch defaultChecked disabled />} label="disabled on" />
            </MuiPreviewRow>
            <MuiPreviewRow>
                {(['end', 'start', 'top', 'bottom'] as const).map((placement) => (
                    <FormControlLabel
                        key={placement}
                        labelPlacement={placement}
                        control={<Switch defaultChecked />}
                        label={placement}
                    />
                ))}
            </MuiPreviewRow>

            <MuiPreviewLabel>Slider</MuiPreviewLabel>
            <Stack spacing={3} sx={{ maxWidth: 480, pt: 1 }}>
                {paletteColors.map((color) => (
                    <Slider key={color} defaultValue={40} color={color} valueLabelDisplay="auto" aria-label={color} />
                ))}
                <Slider size="small" defaultValue={30} aria-label="small" />
                <Slider defaultValue={[20, 60]} valueLabelDisplay="auto" aria-label="range" />
                <Slider track="inverted" defaultValue={60} aria-label="inverted" />
                <Slider disabled defaultValue={40} aria-label="disabled" />
                <Slider
                    defaultValue={50}
                    marks={[
                        { value: 0, label: '0' },
                        { value: 50, label: '50' },
                        { value: 100, label: '100' },
                    ]}
                    valueLabelDisplay="on"
                    aria-label="marks"
                />
            </Stack>
            <Box sx={{ height: 140, pl: 1 }}>
                <Slider orientation="vertical" defaultValue={40} aria-label="vertical" valueLabelDisplay="auto" />
            </Box>

            <MuiPreviewLabel>Rating</MuiPreviewLabel>
            <MuiPreviewRow>
                <Rating defaultValue={3} />
                <Rating defaultValue={2.5} precision={0.5} />
                <Rating defaultValue={4} size="small" />
                <Rating defaultValue={4} size="large" />
                <Rating defaultValue={3} readOnly />
                <Rating defaultValue={2} disabled />
                <Rating max={10} defaultValue={7} />
            </MuiPreviewRow>
        </MuiPreviewSection>
    );
}

export default MuiPreviewInputs;
