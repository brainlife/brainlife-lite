import InputDebounced from '@/ui/InputDebounced';
import { IResource } from '@/domains/resource/Resource.model';
import {
    IconButton,
    InputAdornment,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Search, Trash2 } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

type ResourceService = NonNullable<NonNullable<IResource['config']>['services']>[number];

const APP_ROW_HEIGHT = 44;

function ResourceSettingsAppsList({
    services,
    onUpdateService,
    onRemoveService,
}: {
    services: ResourceService[];
    onUpdateService: (index: number, updates: Partial<ResourceService>) => void;
    onRemoveService: (index: number) => void;
}) {
    const appsScrollRef = useRef<HTMLDivElement>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const normalizedSearch = searchTerm.trim().toLowerCase();

    const filteredServices = useMemo(() => {
        return services
            .map((service, index) => ({ service, index }))
            .filter(({ service }) => {
                if (!normalizedSearch) return true;

                const serviceName = service.name?.toLowerCase() ?? '';
                const score = service.score !== undefined ? `${service.score}` : '';

                return serviceName.includes(normalizedSearch) || score.includes(normalizedSearch);
            });
    }, [normalizedSearch, services]);

    const rowVirtualizer = useVirtualizer({
        count: filteredServices.length,
        getScrollElement: () => appsScrollRef.current,
        estimateSize: () => APP_ROW_HEIGHT,
        overscan: 10,
        initialRect: { width: 0, height: 400 },
        getItemKey: (index) => {
            const row = filteredServices[index];
            return row ? `${row.index}:${row.service.name ?? ''}` : index;
        },
    });
    const virtualRows = rowVirtualizer.getVirtualItems();
    const paddingTop = virtualRows.length > 0 ? virtualRows[0].start : 0;
    const paddingBottom =
        virtualRows.length > 0 ? rowVirtualizer.getTotalSize() - virtualRows[virtualRows.length - 1].end : 0;

    return (
        <TableContainer
            ref={appsScrollRef}
            sx={{
                ...sleekScrollbarSx,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                maxHeight: { xs: 300, md: 400, xl: 500 },
                overflow: 'auto',
                overflowAnchor: 'none',
            }}
        >
            <Table size="small" stickyHeader>
                <TableHead>
                    <TableRow>
                        <TableCell sx={{ bgcolor: 'background.paper', py: 1, px: 1.5 }}>
                            <InputDebounced
                                fullWidth
                                debounceMs={250}
                                value={searchTerm}
                                onDebouncedChange={setSearchTerm}
                                placeholder="Filter apps..."
                                size="small"
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Search size={16} />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                                Showing {filteredServices.length} of {services.length}
                            </Typography>
                        </TableCell>
                        <TableCell
                            width={140}
                            sx={{
                                bgcolor: 'background.paper',
                                py: 1,
                                px: 1.5,
                                verticalAlign: 'bottom',
                            }}
                        >
                            <Typography variant="subtitle2" fontWeight={600}>
                                Score
                            </Typography>
                        </TableCell>
                        <TableCell width={56} sx={{ bgcolor: 'background.paper' }} />
                    </TableRow>
                </TableHead>
                <TableBody>
                    {filteredServices.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={3}>
                                <Typography variant="body2" color="text.secondary">
                                    No matching apps.
                                </Typography>
                            </TableCell>
                        </TableRow>
                    ) : (
                        <>
                            {paddingTop > 0 && (
                                <TableRow>
                                    <TableCell
                                        colSpan={3}
                                        sx={{ p: 0, border: 0, lineHeight: 0 }}
                                        style={{ height: paddingTop }}
                                    />
                                </TableRow>
                            )}
                            {virtualRows.map((virtualRow) => {
                                const row = filteredServices[virtualRow.index];
                                if (!row) return null;
                                const { service, index } = row;

                                return (
                                    <TableRow
                                        key={virtualRow.key}
                                        data-index={virtualRow.index}
                                        ref={rowVirtualizer.measureElement}
                                        hover={false}
                                        sx={{ '&:hover': { bgcolor: 'transparent' } }}
                                    >
                                        <TableCell
                                            sx={{
                                                maxWidth: 0,
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            <Typography variant="body2">{service.name || 'Unnamed app'}</Typography>
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                size="small"
                                                type="number"
                                                value={service.score ?? ''}
                                                onChange={(event) =>
                                                    onUpdateService(index, {
                                                        score:
                                                            event.target.value === ''
                                                                ? undefined
                                                                : Number(event.target.value),
                                                    })
                                                }
                                                slotProps={{ htmlInput: { min: 0 } }}
                                                sx={{ width: 100 }}
                                            />
                                        </TableCell>
                                        <TableCell align="right">
                                            <IconButton
                                                color="error"
                                                size="small"
                                                onClick={() => onRemoveService(index)}
                                                aria-label={`Remove ${service.name || 'app'}`}
                                            >
                                                <Trash2 size={18} />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                            {paddingBottom > 0 && (
                                <TableRow>
                                    <TableCell
                                        colSpan={3}
                                        sx={{ p: 0, border: 0, lineHeight: 0 }}
                                        style={{ height: paddingBottom }}
                                    />
                                </TableRow>
                            )}
                        </>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

export default ResourceSettingsAppsList;
