import HomeIcon from '@mui/icons-material/Home';
import MailIcon from '@mui/icons-material/Mail';
import SettingsIcon from '@mui/icons-material/Settings';
import {
    AppBar,
    BottomNavigation,
    BottomNavigationAction,
    Box,
    Breadcrumbs,
    Button,
    IconButton,
    Link,
    MobileStepper,
    Pagination,
    Paper,
    Stack,
    Step,
    StepLabel,
    Stepper,
    Tab,
    Tabs,
    Toolbar,
    Typography,
} from '@mui/material';
import { useState } from 'react';
import MuiPreviewSection, { MuiPreviewLabel, MuiPreviewRow } from './MuiPreviewSection';

const steps = ['Select', 'Configure', 'Review'];
const appBarColors = ['default', 'primary', 'secondary', 'transparent'] as const;

function MuiPreviewNavigation() {
    const [tab, setTab] = useState(0);
    const [nav, setNav] = useState(0);
    const [activeStep, setActiveStep] = useState(1);

    return (
        <MuiPreviewSection id="navigation" title="Navigation">
            <MuiPreviewLabel>Tabs</MuiPreviewLabel>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={tab} onChange={(_event, next: number) => setTab(next)}>
                    <Tab label="Item one" />
                    <Tab label="Item two" />
                    <Tab label="Disabled" disabled />
                </Tabs>
            </Box>
            <Tabs
                value={tab === 2 ? 0 : tab}
                onChange={(_event, next: number) => setTab(next)}
                textColor="primary"
                indicatorColor="primary"
                variant="fullWidth"
            >
                <Tab label="Full width" />
                <Tab label="Primary" />
                <Tab label="Centered text" />
            </Tabs>
            <Tabs value={0} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile>
                {Array.from({ length: 8 }, (_item, index) => (
                    <Tab key={index} label={`Tab ${index + 1}`} />
                ))}
            </Tabs>
            <Typography variant="body2">Selected tab index: {tab}</Typography>

            <MuiPreviewLabel>Breadcrumbs and Link</MuiPreviewLabel>
            <Breadcrumbs>
                <Link component="button" type="button" underline="hover">
                    Home
                </Link>
                <Link component="button" type="button" underline="hover">
                    Library
                </Link>
                <Typography color="text.primary">Current</Typography>
            </Breadcrumbs>
            <Breadcrumbs separator="›" maxItems={2}>
                <Link component="button" type="button">
                    One
                </Link>
                <Link component="button" type="button">
                    Two
                </Link>
                <Link component="button" type="button">
                    Three
                </Link>
                <Typography color="text.primary">Four</Typography>
            </Breadcrumbs>
            <MuiPreviewRow>
                <Link component="button" type="button" underline="always">
                    always
                </Link>
                <Link component="button" type="button" underline="hover">
                    hover
                </Link>
                <Link component="button" type="button" underline="none">
                    none
                </Link>
                <Link component="button" type="button" color="secondary">
                    secondary
                </Link>
                <Link component="button" type="button" color="inherit">
                    inherit
                </Link>
                <Link component="button" type="button" variant="body2">
                    body2
                </Link>
            </MuiPreviewRow>

            <MuiPreviewLabel>Pagination</MuiPreviewLabel>
            {(['text', 'outlined'] as const).map((variant) => (
                <MuiPreviewRow key={variant}>
                    {(['standard', 'primary', 'secondary'] as const).map((color) => (
                        <Pagination key={`${variant}-${color}`} count={5} page={2} variant={variant} color={color} />
                    ))}
                </MuiPreviewRow>
            ))}
            <MuiPreviewRow>
                <Pagination count={8} shape="circular" color="primary" />
                <Pagination count={5} shape="rounded" variant="outlined" />
                <Pagination count={5} size="small" />
                <Pagination count={5} size="large" />
                <Pagination count={5} disabled />
            </MuiPreviewRow>

            <MuiPreviewLabel>BottomNavigation</MuiPreviewLabel>
            <Paper variant="outlined">
                <BottomNavigation showLabels value={nav} onChange={(_event, next: number) => setNav(next)}>
                    <BottomNavigationAction label="Home" icon={<HomeIcon />} />
                    <BottomNavigationAction label="Mail" icon={<MailIcon />} />
                    <BottomNavigationAction label="Settings" icon={<SettingsIcon />} />
                </BottomNavigation>
            </Paper>

            <MuiPreviewLabel>Stepper</MuiPreviewLabel>
            <Stepper activeStep={activeStep}>
                {steps.map((label, index) => (
                    <Step key={label} completed={index < activeStep}>
                        <StepLabel
                            optional={index === 1 ? <Typography variant="caption">Optional</Typography> : undefined}
                        >
                            {label}
                        </StepLabel>
                    </Step>
                ))}
            </Stepper>
            <Stepper activeStep={activeStep} alternativeLabel>
                {steps.map((label) => (
                    <Step key={label}>
                        <StepLabel>{label}</StepLabel>
                    </Step>
                ))}
            </Stepper>
            <MuiPreviewRow>
                <Button size="small" disabled={activeStep === 0} onClick={() => setActiveStep((step) => step - 1)}>
                    Back
                </Button>
                <Button
                    size="small"
                    variant="contained"
                    disabled={activeStep === steps.length}
                    onClick={() => setActiveStep((step) => step + 1)}
                >
                    Next
                </Button>
            </MuiPreviewRow>
            <MobileStepper
                variant="dots"
                steps={3}
                position="static"
                activeStep={Math.min(activeStep, 2)}
                nextButton={
                    <Button size="small" onClick={() => setActiveStep((step) => Math.min(step + 1, 2))}>
                        Next
                    </Button>
                }
                backButton={
                    <Button size="small" onClick={() => setActiveStep((step) => Math.max(step - 1, 0))}>
                        Back
                    </Button>
                }
            />
            <MobileStepper
                variant="progress"
                steps={3}
                position="static"
                activeStep={Math.min(activeStep, 2)}
                sx={{ maxWidth: 480 }}
                nextButton={
                    <Button size="small" onClick={() => setActiveStep((step) => Math.min(step + 1, 2))}>
                        Next
                    </Button>
                }
                backButton={
                    <Button size="small" onClick={() => setActiveStep((step) => Math.max(step - 1, 0))}>
                        Back
                    </Button>
                }
            />
            <MobileStepper
                variant="text"
                steps={3}
                position="static"
                activeStep={Math.min(activeStep, 2)}
                nextButton={
                    <Button size="small" onClick={() => setActiveStep((step) => Math.min(step + 1, 2))}>
                        Next
                    </Button>
                }
                backButton={
                    <Button size="small" onClick={() => setActiveStep((step) => Math.max(step - 1, 0))}>
                        Back
                    </Button>
                }
            />

            <MuiPreviewLabel>AppBar</MuiPreviewLabel>
            <Stack spacing={1}>
                {appBarColors.map((color) => (
                    <AppBar key={color} position="static" color={color}>
                        <Toolbar>
                            <Typography sx={{ flexGrow: 1 }}>{color}</Typography>
                            <Button color="inherit">Action</Button>
                            <IconButton color="inherit" aria-label="settings">
                                <SettingsIcon />
                            </IconButton>
                        </Toolbar>
                    </AppBar>
                ))}
                <AppBar position="static" color="primary">
                    <Toolbar variant="dense">
                        <Typography>dense toolbar</Typography>
                    </Toolbar>
                </AppBar>
            </Stack>
        </MuiPreviewSection>
    );
}

export default MuiPreviewNavigation;
