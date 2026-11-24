// PROTOTYPE: integrated infrastructure dashboard on mock data. Throwaway, do not merge to main.
// Layout: row 1 = [credits (2 compact cards) over Resources] | Mounts; row 2 = Jetstream full width, click an instance for its containers.
import { Box, Chip, Divider, LinearProgress, ListItemButton, Paper, Stack, Typography } from '@mui/material';
import { ReactNode, useState } from 'react';
import {
    CLUSTERS,
    CREDITS,
    formatAge,
    HealthStatus,
    JETSTREAM_VMS,
    MOCK_PROBE_AGE_MIN,
    MOUNT_STATE_LABEL,
    MOUNTS,
    STALE_AFTER_MINUTES,
    STATUS_COLOR,
    worstStatus,
} from './InfraHealthPrototype.mock';

const Dot = ({ status }: { status: HealthStatus }) => (
    <Box
        sx={{
            width: 10,
            height: 10,
            flexShrink: 0,
            borderRadius: '50%',
            bgcolor: status === 'unknown' ? 'action.disabled' : `${STATUS_COLOR[status]}.main`,
        }}
    />
);

const Message = ({ text }: { text: string }) =>
    text ? (
        <Typography variant="caption" color="error" sx={{ display: 'block', pl: 2.5 }}>
            {text}
        </Typography>
    ) : null;

function Card({
    title,
    status,
    ageMin,
    sx,
    children,
}: {
    title: string;
    status: HealthStatus;
    ageMin: number;
    sx: object;
    children: ReactNode;
}) {
    return (
        <Paper variant="outlined" sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5, ...sx }}>
            <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="h6" sx={{ flexGrow: 1 }}>
                    {title}
                </Typography>
                {ageMin > STALE_AFTER_MINUTES && <Chip size="small" variant="outlined" color="warning" label="stale" />}
                <Typography variant="caption" color="text.secondary">
                    {formatAge(ageMin)}
                </Typography>
                <Chip size="small" color={STATUS_COLOR[status]} label={status} />
            </Stack>
            {children}
        </Paper>
    );
}

function CreditCard({ credit }: { credit: (typeof CREDITS)[number] }) {
    const daysLeft = Math.floor(credit.balance / credit.burn_per_day);
    return (
        <Paper variant="outlined" sx={{ px: 2, py: 1.5 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body2" color="text.secondary">
                    {credit.name}
                </Typography>
                <Dot status={credit.status} />
            </Stack>
            <Typography variant="h5">
                {credit.balance.toLocaleString()}{' '}
                <Typography component="span" variant="body2" color="text.secondary">
                    {credit.unit}
                </Typography>
            </Typography>
            <LinearProgress
                variant="determinate"
                value={Math.min(100, (daysLeft / 180) * 100)}
                color={daysLeft < 60 ? 'warning' : 'primary'}
                sx={{ my: 0.5 }}
            />
            <Typography variant="caption" color="text.secondary">
                ~{daysLeft} days left · {credit.burn_per_day.toLocaleString()}/day
            </Typography>
        </Paper>
    );
}

function InfraHealthPrototype() {
    const [selectedVm, setSelectedVm] = useState<string | null>(null);
    const vm = JETSTREAM_VMS.find((item) => item.name === selectedVm) ?? null;
    const mountStatus = worstStatus(MOUNTS.map((m) => m.status));
    const vmStatus = worstStatus(JETSTREAM_VMS.map((v) => v.status));
    const resourceStatus = worstStatus(CLUSTERS.map((c) => c.status));

    return (
        <Box sx={{ mt: 2, display: 'grid', gap: 2, gridTemplateColumns: 'repeat(12, 1fr)' }}>
            <Stack spacing={2} sx={{ gridColumn: { xs: 'span 12', lg: 'span 6' } }}>
                <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(2, 1fr)' }}>
                    {CREDITS.map((credit) => (
                        <CreditCard key={credit.name} credit={credit} />
                    ))}
                </Box>
                <Card
                    title="Resources"
                    status={resourceStatus}
                    ageMin={MOCK_PROBE_AGE_MIN.compute}
                    sx={{ flexGrow: 1 }}
                >
                    <Stack spacing={2} divider={<Divider flexItem />}>
                        {CLUSTERS.map((cluster) => (
                            <Box key={cluster.name}>
                                <Stack direction="row" alignItems="center" spacing={1.5}>
                                    <Dot status={cluster.status} />
                                    <Typography fontWeight={600} sx={{ flexGrow: 1 }}>
                                        {cluster.name}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {Object.entries(cluster.nodes)
                                            .map(([state, n]) => `${n} ${state}`)
                                            .join(' · ')}
                                    </Typography>
                                </Stack>
                                <Typography variant="body2" color="text.secondary" sx={{ pl: 2.5 }}>
                                    {cluster.running} running · {cluster.pending} pending · {cluster.failed24h} failed
                                    (24h)
                                </Typography>
                                <Message text={cluster.message} />
                            </Box>
                        ))}
                    </Stack>
                </Card>
            </Stack>

            <Card
                title="Mounts"
                status={mountStatus}
                ageMin={MOCK_PROBE_AGE_MIN.storage}
                sx={{ gridColumn: { xs: 'span 12', lg: 'span 6' } }}
            >
                <Stack spacing={1} divider={<Divider flexItem />}>
                    {MOUNTS.map((mount) => (
                        <Box key={mount.name + mount.machine}>
                            <Stack direction="row" alignItems="center" spacing={1.5}>
                                <Dot status={mount.status} />
                                <Typography sx={{ flexGrow: 1 }}>
                                    {mount.name}{' '}
                                    <Typography component="span" color="text.secondary">
                                        · {mount.machine}
                                    </Typography>
                                </Typography>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ minWidth: 80, textAlign: 'right' }}
                                >
                                    {mount.size_tb === null ? 'size unknown' : `${mount.size_tb} TB`}
                                </Typography>
                                <Typography variant="body2" sx={{ minWidth: 64, textAlign: 'right' }}>
                                    {MOUNT_STATE_LABEL[mount.status]}
                                </Typography>
                            </Stack>
                            <Message text={mount.message} />
                        </Box>
                    ))}
                </Stack>
            </Card>

            <Card title="Jetstream" status={vmStatus} ageMin={MOCK_PROBE_AGE_MIN.hosts} sx={{ gridColumn: 'span 12' }}>
                <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: vm ? '1fr 1fr' : '1fr' } }}>
                    <Stack spacing={0.5}>
                        {JETSTREAM_VMS.map((item) => {
                            const bad = item.containers.filter((c) => !c.healthy).length;
                            return (
                                <ListItemButton
                                    key={item.name}
                                    selected={item.name === selectedVm}
                                    onClick={() => setSelectedVm(item.name === selectedVm ? null : item.name)}
                                    sx={{ borderRadius: 1, gap: 1.5 }}
                                >
                                    <Dot status={item.status} />
                                    <Typography fontWeight={600} sx={{ minWidth: 120 }}>
                                        {item.name}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 72 }}>
                                        {item.state}
                                    </Typography>
                                    <Box
                                        sx={{
                                            flexGrow: 1,
                                            display: 'grid',
                                            gap: 1.5,
                                            gridTemplateColumns: 'repeat(2, 1fr)',
                                        }}
                                    >
                                        {item.disks.map((disk) => (
                                            <Stack key={disk.path} spacing={0.25}>
                                                <Typography variant="caption" color="text.secondary">
                                                    {disk.path} ·{' '}
                                                    {disk.used_pct === null
                                                        ? 'unknown'
                                                        : `${100 - disk.used_pct}% free`}
                                                </Typography>
                                                <LinearProgress
                                                    variant="determinate"
                                                    value={disk.used_pct ?? 0}
                                                    color={
                                                        disk.used_pct !== null && disk.used_pct > 85
                                                            ? 'error'
                                                            : 'primary'
                                                    }
                                                    sx={{ opacity: disk.used_pct === null ? 0.3 : 1 }}
                                                />
                                            </Stack>
                                        ))}
                                    </Box>
                                    {item.containers.length > 0 && (
                                        <Chip
                                            size="small"
                                            color={bad ? 'error' : 'default'}
                                            variant={bad ? 'filled' : 'outlined'}
                                            label={`${item.containers.length - bad}/${item.containers.length} containers`}
                                        />
                                    )}
                                </ListItemButton>
                            );
                        })}
                    </Stack>

                    {vm && (
                        <Paper variant="outlined" sx={{ p: 2 }}>
                            <Typography fontWeight={600} sx={{ mb: 1 }}>
                                {vm.name} · containers
                            </Typography>
                            {vm.containers.length === 0 ? (
                                <Typography variant="body2" color="text.secondary">
                                    No containers monitored on this instance.
                                </Typography>
                            ) : (
                                <Stack spacing={1} divider={<Divider flexItem />}>
                                    {vm.containers.map((c) => (
                                        <Stack key={c.name} direction="row" alignItems="center" spacing={1.5}>
                                            <Dot status={c.healthy ? 'ok' : 'error'} />
                                            <Typography sx={{ flexGrow: 1 }}>{c.name}</Typography>
                                            <Typography variant="body2" color={c.healthy ? 'text.secondary' : 'error'}>
                                                {c.state}
                                            </Typography>
                                        </Stack>
                                    ))}
                                </Stack>
                            )}
                        </Paper>
                    )}
                </Box>
            </Card>
        </Box>
    );
}

export default InfraHealthPrototype;
