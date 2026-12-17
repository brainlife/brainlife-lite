import { formatDatatypeToShortName, legacyBrainlifeStringToColor } from '@/domains/datatype/datatypeDisplay';
import { CHIP_STYLES } from '@/domains/datatype/Datatype';
import DatatypeOutlineChip from '@/domains/datatype/DatatypeOutlineChip';
import DonutChart from './DonutChart';
import PageSectionListItem from '@/ui/Layout/PageSectionListItem';
import OverflowItems from '@/ui/OverflowItems';
import { IProject } from '@/domains/project/Project.model';
import { Avatar, Box, Chip, Stack, Tooltip, Typography } from '@mui/material';
import { BrainCog, Calendar, Folder, Globe, LockIcon, PersonStanding, Scale, Server, Workflow } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { memo } from 'react';
import { lineClampSx } from '@/ui/sx.helpers';
import { useProjectListItem } from '../hooks/useProjectListItem';
import { appChipSx, MEMBERSHIP_ROLE_META, MetaStat, SideCell, statusChipSx } from './ProjectListItemParts';

function ProjectListItem({ height, ...project }: IProject & { height?: number }) {
    const { name, desc, avatar, _id } = project;
    const {
        chipOrientation,
        isMediumOrSmaller,
        subjectCount,
        dataObjectCount,
        dataObjectSize,
        rulesCount,
        agreementCount,
        canUsePublicResources,
        isPrivate,
        accessLabel,
        updatedLabel,
        membershipRole,
        datatypes,
        apps,
        statuses,
    } = useProjectListItem(project);
    const membershipMeta = membershipRole ? MEMBERSHIP_ROLE_META[membershipRole] : null;

    return (
        <PageSectionListItem
            to={_id ? `/projects/${_id}` : undefined}
            sx={
                height == null
                    ? undefined
                    : {
                          height,
                          boxSizing: 'border-box',
                      }
            }
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'stretch',
                    flexDirection: { xs: 'column', md: 'row' },
                    minWidth: 0,
                    minHeight: 0,
                    height: height == null ? undefined : '100%',
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        alignItems: { xs: 'stretch', sm: 'flex-start' },
                        gap: 1.5,
                        flex: 1,
                        minWidth: 0,
                    }}
                >
                    <Box
                        sx={{
                            position: 'relative',
                            width: 80,
                            height: 80,
                            flexShrink: 0,
                            alignSelf: { xs: 'center', sm: 'auto' },
                            mt: 0.25,
                            '& .apexcharts-canvas': {
                                margin: '0 !important',
                            },
                        }}
                    >
                        <DonutChart width="80px" height="80px" segments={statuses} />
                        <Avatar
                            src={avatar || undefined}
                            alt={name}
                            variant="circular"
                            sx={[
                                {
                                    position: 'absolute',
                                    inset: 0,
                                    m: 'auto',
                                    width: 55,
                                    height: 55,
                                    bgcolor: 'background',
                                    color: 'secondary.contrastText',
                                    zIndex: 0,
                                    fontWeight: 600,
                                    fontSize: '0.875rem',
                                },
                            ]}
                        >
                            <Folder size={24} />
                        </Avatar>
                    </Box>

                    <Stack
                        spacing={0.35}
                        sx={{
                            flex: 1,
                            minWidth: 0,
                            mb: { xs: 1, md: 0 },
                            alignItems: { xs: 'center', sm: 'stretch' },
                            textAlign: { xs: 'center', sm: 'left' },
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, minWidth: 0 }}>
                            <Tooltip title={accessLabel} arrow placement="top">
                                <Box
                                    component="span"
                                    aria-label={accessLabel}
                                    sx={{
                                        display: 'inline-flex',
                                        flexShrink: 0,
                                        mt: '2px',
                                        color: isPrivate ? 'text.secondary' : 'primary.main',
                                    }}
                                >
                                    {isPrivate ? <LockIcon size={14} /> : <Globe size={14} />}
                                </Box>
                            </Tooltip>
                            <Typography
                                variant="body2"
                                sx={{
                                    color: 'primary.main',
                                    wordBreak: 'break-word',
                                    minWidth: 0,
                                    textAlign: 'left',
                                    ...lineClampSx(1),
                                }}
                            >
                                {name}
                            </Typography>
                        </Box>

                        {desc && (
                            <Typography sx={lineClampSx(1)} variant="caption" color="text.secondary">
                                {desc}
                            </Typography>
                        )}

                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.25,
                                color: 'text.secondary',
                                flexWrap: 'nowrap',
                                minWidth: 0,
                            }}
                        >
                            <MetaStat
                                icon={<PersonStanding size={13} />}
                                label={isMediumOrSmaller ? `${subjectCount}` : `${subjectCount} subjects`}
                            />
                            <MetaStat
                                icon={<BrainCog size={13} />}
                                label={
                                    isMediumOrSmaller
                                        ? dataObjectSize
                                            ? `${dataObjectCount} (${prettyBytes(dataObjectSize)})`
                                            : `${dataObjectCount}`
                                        : `${dataObjectCount} data objects${
                                              dataObjectSize ? ` (${prettyBytes(dataObjectSize)})` : ''
                                          }`
                                }
                            />
                            <MetaStat
                                icon={<Workflow size={13} />}
                                label={isMediumOrSmaller ? `${rulesCount}` : `${rulesCount} rules`}
                            />
                            {updatedLabel && (
                                <MetaStat
                                    icon={<Calendar size={13} />}
                                    label={isMediumOrSmaller ? updatedLabel : `Updated ${updatedLabel}`}
                                />
                            )}
                        </Box>

                        <Box
                            sx={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                justifyContent: { xs: 'center', sm: 'flex-start' },
                                gap: 0.5,
                                pt: 0.75,
                            }}
                        >
                            {membershipMeta && (
                                <Chip
                                    icon={membershipMeta.icon}
                                    label={membershipMeta.label}
                                    size="small"
                                    color="primary"
                                    variant="filled"
                                    sx={statusChipSx}
                                />
                            )}
                            {agreementCount > 0 && (
                                <Chip
                                    icon={<Scale size={12} />}
                                    label={
                                        agreementCount === 1 ? '1 data agreement' : `${agreementCount} data agreements`
                                    }
                                    size="small"
                                    color="warning"
                                    variant="outlined"
                                    sx={statusChipSx}
                                />
                            )}
                            <Chip
                                icon={<Server size={12} />}
                                label={canUsePublicResources ? 'Public resources' : 'No public resources'}
                                size="small"
                                color={canUsePublicResources ? 'success' : 'default'}
                                variant="outlined"
                                sx={statusChipSx}
                            />
                        </Box>
                    </Stack>
                </Box>

                <SideCell label="Datatypes" isEmpty={datatypes.length === 0}>
                    <OverflowItems
                        items={datatypes}
                        orientation={chipOrientation}
                        gap={0.4}
                        getItemKey={(datatype, index) => datatype._id || `${datatype.name ?? 'datatype'}-${index}`}
                        getHiddenTitle={(hiddenDatatypes) =>
                            hiddenDatatypes
                                .map((datatype) =>
                                    formatDatatypeToShortName(datatype.name || datatype._id || 'Datatype')
                                )
                                .join(', ')
                        }
                        renderItem={(datatype) => (
                            <DatatypeOutlineChip
                                label={formatDatatypeToShortName(datatype.name || datatype._id || 'Datatype')}
                                color={legacyBrainlifeStringToColor(datatype.name || '')}
                                title={datatype.name}
                                chipStyle={CHIP_STYLES.sm}
                            />
                        )}
                    />
                </SideCell>

                <SideCell label="Apps" isEmpty={apps.length === 0}>
                    <OverflowItems
                        items={apps}
                        orientation={chipOrientation}
                        gap={0.4}
                        getItemKey={(appName, index) => `${appName}-${index}`}
                        getHiddenTitle={(hiddenApps) => hiddenApps.join(', ')}
                        renderItem={(appName) => (
                            <Chip label={appName} size="small" variant="outlined" title={appName} sx={appChipSx} />
                        )}
                    />
                </SideCell>
            </Box>
        </PageSectionListItem>
    );
}

const Memoized = memo(ProjectListItem);

export default Memoized;
