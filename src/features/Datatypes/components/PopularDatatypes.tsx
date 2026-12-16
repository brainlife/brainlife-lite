import Datatype from '@/domains/datatype/Datatype';
import { appQueries } from '@/domains/app/appQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { Box, Grid, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { collectRequiredIoDatatypes, POPULAR_DATATYPE_COUNT } from '../PopularDatatypes.helpers';
import { lineClampSx } from '@/ui/sx.helpers';

const POPULAR_APP_FETCH_LIMIT = 20;

function PopularDatatypeCard({ datatype }: { datatype: IDataType }) {
    return (
        <Paper
            elevation={0}
            {...(datatype._id ? { component: RouterLink, to: `/datatypes/${datatype._id}` } : {})}
            sx={{
                display: 'block',
                height: '100%',
                p: 1.5,
                textDecoration: 'none',
                color: 'inherit',
                '&:hover': {
                    bgcolor: 'surfaceMuted',
                },
            }}
        >
            <Stack spacing={0.5} sx={{ minWidth: 0 }}>
                <Datatype
                    name={datatype.name || ''}
                    useShortName
                    datatypeTags={[]}
                    annotations={[]}
                    size="md"
                    supportsGroupAnalysis={datatype.groupAnalysis ?? false}
                    supportsValidation={!!datatype.validator}
                />
                {datatype.desc && (
                    <Typography sx={lineClampSx(2)} variant="body2" color="text.secondary">
                        {datatype.desc}
                    </Typography>
                )}
            </Stack>
        </Paper>
    );
}

function PopularDatatypesSkeleton() {
    return (
        <Grid container spacing={1.5}>
            {Array.from({ length: POPULAR_DATATYPE_COUNT }, (_, index) => (
                <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
                    <Paper elevation={0} sx={{ p: 1.5 }}>
                        <Stack spacing={0.75}>
                            <Skeleton variant="rounded" width={140} height={22} />
                            <Skeleton variant="text" width="80%" />
                        </Stack>
                    </Paper>
                </Grid>
            ))}
        </Grid>
    );
}

function PopularDatatypes() {
    const { data: apps, isLoading, isError } = useQuery(appQueries.mostPopular(POPULAR_APP_FETCH_LIMIT));
    const datatypes = useMemo(() => collectRequiredIoDatatypes(apps ?? []), [apps]);

    if (isError || (!isLoading && datatypes.length === 0)) return null;

    return (
        <Box>
            <Typography variant="subtitle1" color="primary" sx={{ mb: 1 }}>
                Popular
            </Typography>
            {isLoading ? (
                <PopularDatatypesSkeleton />
            ) : (
                <Grid container spacing={1.5}>
                    {datatypes.map((datatype) => (
                        <Grid key={datatype._id} size={{ xs: 12, sm: 6, md: 4 }}>
                            <PopularDatatypeCard datatype={datatype} />
                        </Grid>
                    ))}
                </Grid>
            )}
        </Box>
    );
}

export default PopularDatatypes;
