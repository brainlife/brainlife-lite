import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { userQueries } from '@/domains/user/userQueries';
import { IApp } from '@/domains/app/App.model';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useQuery } from '@tanstack/react-query';
import { useVirtualizer, useWindowVirtualizer } from '@tanstack/react-virtual';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AppsByType } from '../hooks/useAppsFilter';
import AppsPageListItem from './AppsPageListItem';
import { IAvatarProfileUser } from '@/components/Avatar/AvatarProfile';

const APP_ROW_HEIGHT = 116;
const NARROW_APP_ROW_HEIGHT = 160;
const SECTION_TITLE_HEIGHT = 32;
const GROUP_GAP = 8;

type AppsPageListRow =
    | { kind: 'header'; key: string; title: string; count: number }
    | { kind: 'app'; key: string; app: IApp; isFirst: boolean; isLast: boolean; hasTrailingGap: boolean };

function buildAppsPageListRows(groups: AppsByType[]): AppsPageListRow[] {
    return groups.flatMap((group, groupIndex) => {
        const isLastGroup = groupIndex === groups.length - 1;
        const header: AppsPageListRow = {
            kind: 'header',
            key: `header:${group.type}`,
            title: group.type,
            count: group.apps.length,
        };
        const appRows: AppsPageListRow[] = group.apps.map((app, appIndex) => ({
            kind: 'app',
            key: app._id,
            app,
            isFirst: appIndex === 0,
            isLast: appIndex === group.apps.length - 1,
            hasTrailingGap: appIndex === group.apps.length - 1 && !isLastGroup,
        }));

        return [header, ...appRows];
    });
}

function AppsPageListView({
    groups,
    scrollElement,
    selectedAppId,
    disabledAppIds,
    myAppIds,
    onSelectApp,
}: {
    groups: AppsByType[];
    scrollElement?: HTMLElement;
    selectedAppId?: string;
    disabledAppIds?: Set<string>;
    myAppIds?: Set<string>;
    onSelectApp?: (app: IApp) => void;
}) {
    const listRef = useRef<HTMLDivElement>(null);
    const [scrollMargin, setScrollMargin] = useState(0);
    const isNarrowScreen = useMediaQuery((theme) => theme.breakpoints.down('md'), { noSsr: true });
    const appRowHeight = isNarrowScreen ? NARROW_APP_ROW_HEIGHT : APP_ROW_HEIGHT;
    const rows = useMemo(() => buildAppsPageListRows(groups), [groups]);
    const adminIds = useMemo(
        () =>
            [
                ...new Set(
                    groups.flatMap((group) =>
                        group.apps.flatMap((app) => (app.admins ?? []).filter(Boolean).map(String))
                    )
                ),
            ].sort(),
        [groups]
    );
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const {
        data: usersData,
        isLoading: isLoadingUsers,
        isError: isUsersError,
    } = useQuery(userQueries.byIds.ids(adminIds, false));
    const usersById = useMemo(() => {
        const usersById = new Map<string, IAvatarProfileUser>();
        for (const profile of usersData?.profiles ?? []) {
            const user = {
                fullname: profile.fullname,
                username: profile.username,
                email: profile.email,
                avatar: profile.avatar,
                bio: profile.profile?.public?.bio,
                institution: profile.profile?.public?.institution,
            };
            if (profile.sub != null) usersById.set(String(profile.sub), user);
            if (profile._id) usersById.set(profile._id, user);
        }
        return usersById;
    }, [usersData?.profiles]);

    useLayoutEffect(() => {
        const listElement = listRef.current;
        if (!listElement) return;

        const updateScrollMargin = () => {
            const listTop = listElement.getBoundingClientRect().top;
            const nextScrollMargin = Math.round(
                scrollElement
                    ? listTop - scrollElement.getBoundingClientRect().top + scrollElement.scrollTop
                    : listTop + window.scrollY
            );
            setScrollMargin((current) => (current === nextScrollMargin ? current : nextScrollMargin));
        };

        updateScrollMargin();
        const resizeObserver = new ResizeObserver(updateScrollMargin);
        resizeObserver.observe(scrollElement?.firstElementChild ?? document.body);
        window.addEventListener('resize', updateScrollMargin);

        return () => {
            resizeObserver.disconnect();
            window.removeEventListener('resize', updateScrollMargin);
        };
    }, [rows, scrollElement]);

    const virtualizerOptions = {
        count: rows.length,
        estimateSize: (index: number) => {
            const row = rows[index];
            if (!row || row.kind === 'header') return SECTION_TITLE_HEIGHT;
            return appRowHeight + (row.hasTrailingGap ? GROUP_GAP : 0);
        },
        overscan: 14,
        scrollMargin,
        getItemKey: (index: number) => rows[index]?.key ?? index,
    };
    const windowVirtualizer = useWindowVirtualizer({ ...virtualizerOptions, enabled: !scrollElement });
    const elementVirtualizer = useVirtualizer({
        ...virtualizerOptions,
        getScrollElement: () => scrollElement ?? null,
        enabled: !!scrollElement,
    });
    const virtualizer = scrollElement ? elementVirtualizer : windowVirtualizer;

    if (rows.length === 0) return null;

    return (
        <Box ref={listRef} sx={{ position: 'relative', width: '100%', overflowAnchor: 'none' }}>
            <Box sx={{ height: virtualizer.getTotalSize(), position: 'relative', width: '100%' }}>
                {virtualizer.getVirtualItems().map((virtualRow) => {
                    const row = rows[virtualRow.index];
                    if (!row) return null;

                    return (
                        <Box
                            key={virtualRow.key}
                            style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: virtualRow.size,
                                transform: `translateY(${virtualRow.start - virtualizer.options.scrollMargin}px)`,
                            }}
                        >
                            {row.kind === 'header' ? (
                                <Typography
                                    variant="h6"
                                    color="primary"
                                    noWrap
                                    sx={{
                                        height: SECTION_TITLE_HEIGHT,
                                        display: 'flex',
                                        alignItems: 'flex-end',
                                        pb: 1,
                                        boxSizing: 'border-box',
                                    }}
                                >
                                    {row.title} ({row.count})
                                </Typography>
                            ) : (
                                <AppsPageListItem
                                    app={row.app}
                                    datatypesMap={datatypesMap}
                                    admins={[...new Set(row.app.admins ?? [])].filter(Boolean).map((id) => {
                                        const adminId = String(id);
                                        return { id: adminId, user: usersById.get(adminId) };
                                    })}
                                    isLoadingUsers={isLoadingUsers}
                                    isUsersError={isUsersError}
                                    isFirst={row.isFirst}
                                    isLast={row.isLast}
                                    height={appRowHeight}
                                    isMine={myAppIds?.has(row.app._id)}
                                    isSelected={!!selectedAppId && row.app._id === selectedAppId}
                                    isDisabled={disabledAppIds?.has(row.app._id)}
                                    onSelect={onSelectApp ? () => onSelectApp(row.app) : undefined}
                                />
                            )}
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
}

export default AppsPageListView;
