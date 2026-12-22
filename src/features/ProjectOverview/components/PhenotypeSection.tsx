import { Alert, MenuItem, Skeleton, Stack, TextField, Typography } from '@mui/material';
import type { ColoredGroup } from './ProjectDashboard.helpers';
import { FIRST_SESSION, usePhenotypeCard } from '../hooks/usePhenotypeCard';
import PanelPlot from './PanelPlot';

const PLOT_HEIGHT = 300;

function PhenotypePlot({ phenotype }: { phenotype: ReturnType<typeof usePhenotypeCard> }) {
    if (phenotype.isLoading) return <Skeleton variant="rounded" height={PLOT_HEIGHT} />;
    if (phenotype.isError) return <Alert severity="info">Could not load the phenotype tables.</Alert>;
    if (!phenotype.panel || phenotype.panel.series.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No values to plot in this column.
            </Typography>
        );
    }
    return <PanelPlot panel={phenotype.panel} height={PLOT_HEIGHT} />;
}

export default function PhenotypeSection({
    projectId,
    canReadTables,
    splitFor,
}: {
    projectId: string;
    /** the warehouse serves phenotype tables to the project's admins and members only */
    canReadTables: boolean;
    splitFor: (subjects: string[]) => ColoredGroup[];
}) {
    const phenotype = usePhenotypeCard(projectId, canReadTables, splitFor);
    if (!phenotype.isLoading && !phenotype.isError && phenotype.tables.length === 0) return null;

    return (
        <Stack spacing={1}>
            <Typography variant="subtitle2">Phenotypes</Typography>
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                <TextField
                    select
                    size="small"
                    label="Table"
                    value={phenotype.table?._id ?? ''}
                    onChange={(event) => phenotype.setTableId(event.target.value)}
                    sx={{ minWidth: 200 }}
                >
                    {phenotype.tables.map((table) => (
                        <MenuItem key={table._id} value={table._id}>
                            {table.name.replace(/^phenotype\//, '')}
                        </MenuItem>
                    ))}
                </TextField>
                {phenotype.sessions.length > 0 && (
                    <TextField
                        select
                        size="small"
                        label="Session"
                        value={phenotype.session}
                        onChange={(event) => phenotype.setSession(event.target.value)}
                        sx={{ minWidth: 160 }}
                    >
                        <MenuItem value={FIRST_SESSION}>First per subject</MenuItem>
                        {phenotype.sessions.map((session) => (
                            <MenuItem key={session} value={session}>
                                {session}
                            </MenuItem>
                        ))}
                    </TextField>
                )}
                <TextField
                    select
                    size="small"
                    label="Column"
                    value={phenotype.column ?? ''}
                    onChange={(event) => phenotype.setColumn(event.target.value)}
                    disabled={phenotype.columns.length === 0}
                    sx={{ minWidth: 200 }}
                >
                    {phenotype.columns.map((column) => (
                        <MenuItem key={column} value={column}>
                            {column}
                        </MenuItem>
                    ))}
                </TextField>
            </Stack>
            <PhenotypePlot phenotype={phenotype} />
            {phenotype.panel && phenotype.panel.missing > 0 && (
                <Typography variant="caption" color="text.secondary">
                    Subjects without a value: {phenotype.panel.missing}
                </Typography>
            )}
        </Stack>
    );
}
