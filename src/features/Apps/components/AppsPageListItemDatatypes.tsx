import DatatypeNext from '@/domains/datatype/DatatypeNext';
import OverflowItems from '@/components/OverflowItems';
import { IDatatypesMap } from '@/features/Apps/AppSettings.types';
import { IApp } from '@/domains/app/App.model';
import { getId } from '@/lib/common';
import { formatDatatypeToShortName } from '@/domains/datatype/Datatype.helpers';
import { Box, Typography } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import { ReactNode } from 'react';

type AppDatatypeEntry = {
    id?: string;
    _id?: string;
    datatype?: IApp['inputs'][number]['datatype'];
    datatype_tags?: string[];
    optional?: boolean;
    datatype_tags_pass?: string | null;
};

type AppDatatypeRow = {
    key: string;
    name: string;
    tags: string[];
    optional?: boolean;
    datatypeTagsPassInputId?: string;
};

function getIoDatatypeName(datatype: AppDatatypeEntry['datatype'], datatypesMap: IDatatypesMap | undefined): string {
    if (datatype && typeof datatype === 'object' && datatype.name) return datatype.name;
    const datatypeId = getId(datatype);
    return (datatypeId && datatypesMap?.get(datatypeId)?.datatype.name) || '';
}

function getAppDatatypeRows(entries: AppDatatypeEntry[], datatypesMap: IDatatypesMap | undefined): AppDatatypeRow[] {
    return entries
        .flatMap((entry, index) => {
            const name = getIoDatatypeName(entry.datatype, datatypesMap);
            if (!name) return [];

            return [
                {
                    key: entry.id || entry._id || `${name}-${index}`,
                    name,
                    tags: (entry.datatype_tags ?? []).filter(Boolean),
                    optional: entry.optional,
                    datatypeTagsPassInputId: entry.datatype_tags_pass || undefined,
                },
            ];
        })
        .sort((left, right) =>
            formatDatatypeToShortName(left.name).localeCompare(formatDatatypeToShortName(right.name), undefined, {
                sensitivity: 'base',
            })
        );
}

function SideCell({ label, children }: { label?: string; children: ReactNode }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: { xs: 'row', md: 'column' },
                alignItems: { xs: 'center', md: 'flex-start' },
                justifyContent: 'flex-start',
                alignSelf: 'stretch',
                pl: { xs: 6.5, md: 0 },
                width: { xs: '100%', md: 140, lg: 176 },
                flexShrink: 0,
                minHeight: 0,
                maxHeight: '100%',
                overflow: 'hidden',
            }}
        >
            {label && (
                <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0, minWidth: 64 }}>
                    {label}
                </Typography>
            )}
            {children && (
                <Box sx={{ display: 'flex', flex: 1, minWidth: 0, minHeight: 0, width: '100%' }}>{children}</Box>
            )}
        </Box>
    );
}

function AppsPageListItemDatatypes({
    label,
    entries,
    datatypesMap,
}: {
    label: string;
    entries: AppDatatypeEntry[];
    datatypesMap: IDatatypesMap | undefined;
}) {
    const isNarrowScreen = useMediaQuery((theme) => theme.breakpoints.down('md'), { noSsr: true });

    if (entries.length === 0) {
        return <SideCell label={`no ${label.toLowerCase()}`}>{null}</SideCell>;
    }

    const datatypes = getAppDatatypeRows(entries, datatypesMap);

    return (
        <SideCell label={label}>
            <OverflowItems
                items={datatypes}
                orientation={isNarrowScreen ? 'horizontal' : 'vertical'}
                getItemKey={(datatype) => datatype.key}
                gap={0}
                getHiddenTitle={(hiddenDatatypes) =>
                    hiddenDatatypes.map((datatype) => formatDatatypeToShortName(datatype.name)).join(', ')
                }
                renderItem={(datatype) => (
                    <DatatypeNext
                        name={datatype.name}
                        datatypeTags={datatype.tags}
                        optional={datatype.optional}
                        useShortName
                        size="sm"
                        fullWidth={false}
                    />
                )}
            />
        </SideCell>
    );
}

export default AppsPageListItemDatatypes;
