import DatatypeSettingsSamplesDialogListItem from '@/features/Datatypes/components/DatatypeSettingsSamplesDialogListItem';
import { appQueries } from '@/domains/app/appQueries';
import { IDatasetLite } from '@/domains/dataset/datasetQueries';
import { formatSubjectSession } from '@/domains/dataset/Dataset.helpers';
import { Box, List, ListSubheader } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

function DatatypeSettingsSamplesDialogList({
    datatypeName,
    datasets,
    existing,
    selectedIds,
    onToggle,
}: {
    datatypeName: string;
    datasets: IDatasetLite[];
    existing: Set<string>;
    selectedIds: string[];
    onToggle: (datasetId: string) => void;
}) {
    const { data: apps } = useQuery(appQueries.list());
    const appsMap = useMemo(() => new Map((apps ?? []).map((app) => [app._id, app])), [apps]);
    const subjectSessionGroups = useMemo(() => {
        const groups: { label: string; datasets: IDatasetLite[] }[] = [];
        for (const dataset of datasets) {
            const subject = dataset.meta?.subject || 'No subject';
            const label = formatSubjectSession(subject, dataset.meta?.session);
            const last = groups[groups.length - 1];
            if (last?.label === label) last.datasets.push(dataset);
            else groups.push({ label, datasets: [dataset] });
        }
        return groups;
    }, [datasets]);

    return (
        <List dense disablePadding>
            {subjectSessionGroups.map((group, index) => (
                <li key={group.label}>
                    <Box component="ul" sx={{ p: 0 }}>
                        <ListSubheader
                            sx={{
                                lineHeight: '32px',
                                fontWeight: 600,
                                color: 'text.primary',
                                borderBottom: '1px solid',
                                borderTop: index === 0 ? 'none' : '1px solid',
                                borderColor: 'divider',
                            }}
                        >
                            {group.label}
                        </ListSubheader>
                        {group.datasets.map((dataset) => {
                            const datasetId = dataset._id;
                            if (!datasetId) return null;
                            return (
                                <DatatypeSettingsSamplesDialogListItem
                                    key={datasetId}
                                    dataset={dataset}
                                    datatypeName={datatypeName}
                                    appsMap={appsMap}
                                    alreadyAdded={existing.has(datasetId)}
                                    selected={selectedIds.includes(datasetId)}
                                    onToggle={onToggle}
                                />
                            );
                        })}
                    </Box>
                </li>
            ))}
        </List>
    );
}

export default DatatypeSettingsSamplesDialogList;
