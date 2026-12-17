import { Box, LinearProgress, Pagination, Typography } from '@mui/material';

type PublicDatasetsResultsHeaderProps = {
    isLoading: boolean;
    totalItems: number;
    totalPages: number;
    currentPage: number;
    startIndex: number;
    itemsPerPage: number;
    scopeFailed: boolean;
    scopePartial: boolean;
    onPageChange: (page: number) => void;
};

function PublicDatasetsResultsHeader({
    isLoading,
    totalItems,
    totalPages,
    currentPage,
    startIndex,
    itemsPerPage,
    scopeFailed,
    scopePartial,
    onPageChange,
}: PublicDatasetsResultsHeaderProps) {
    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                mb: 2,
                flexWrap: 'wrap',
            }}
        >
            {isLoading ? (
                <LinearProgress aria-label="Loading public datasets" sx={{ flex: 1, borderRadius: 1 }} />
            ) : (
                <>
                    {totalItems > 0 && (
                        <Pagination
                            size="small"
                            count={Math.max(totalPages, 1)}
                            boundaryCount={1}
                            siblingCount={1}
                            page={currentPage}
                            onChange={(_, value) => onPageChange(value)}
                        />
                    )}
                    <Typography
                        role="status"
                        aria-live="polite"
                        variant="body2"
                        color="text.secondary"
                        sx={{ ml: 'auto' }}
                    >
                        {totalItems > 0 ? (
                            <>
                                <Box component="span" fontWeight={600} color="text.primary">
                                    {totalItems.toLocaleString()} {totalItems === 1 ? 'dataset' : 'datasets'}
                                    {scopeFailed ? ' from cache' : scopePartial ? ' from available sources' : ''}
                                </Box>{' '}
                                · Showing {startIndex + 1}–{Math.min(startIndex + itemsPerPage, totalItems)}
                            </>
                        ) : scopeFailed ? (
                            'Dataset count unavailable'
                        ) : scopePartial ? (
                            '0 matches in available sources'
                        ) : (
                            '0 datasets'
                        )}
                    </Typography>
                </>
            )}
        </Box>
    );
}

export default PublicDatasetsResultsHeader;
