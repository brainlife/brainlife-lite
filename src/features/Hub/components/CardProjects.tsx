import { IAvatarProfileUser } from '@/components/Avatar/AvatarProfile';
import PageSection from '@/components/Layout/PageSection';
import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import { userQueries } from '@/hooks/userQueries';
import { IProject } from '@/models/Project.model';
import { Button, Paper, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import CardProjectsListItem from './CardProjectsListItem';

const INITIAL_VISIBLE_PROJECTS = 20;
const PROJECTS_PAGE_SIZE = 10;

function getParticipantIds(project: IProject): string[] {
    const seen = new Set<string>();
    const ids: string[] = [];

    for (const id of [...(project.admins || []), ...(project.members || []), ...(project.guests || [])]) {
        const participantId = String(id);
        if (!participantId || seen.has(participantId)) continue;
        seen.add(participantId);
        ids.push(participantId);
    }

    return ids;
}

function CardProjects() {
    const { auth } = useAuth();
    const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_PROJECTS);
    const { data: userProjects, isLoading } = useQuery(
        projectQueries.list.userProjects(auth?.payload?.sub?.toString())
    );

    const projects = useMemo(() => {
        if (!userProjects) return [];

        return [...userProjects.iOwn, ...userProjects.adminOf, ...userProjects.memberOf, ...userProjects.guestOf].sort(
            (left, right) => {
                const leftDate = new Date(left.update_date || left.create_date || '').valueOf();
                const rightDate = new Date(right.update_date || right.create_date || '').valueOf();
                return rightDate - leftDate;
            }
        );
    }, [userProjects]);

    const participantIds = useMemo(
        () => [...new Set(projects.flatMap((project) => getParticipantIds(project)))].sort(),
        [projects]
    );
    const {
        data: usersData,
        isLoading: isLoadingUsers,
        isError: isUsersError,
    } = useQuery(userQueries.byIds.ids(participantIds, false));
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

    const visibleProjects = projects.slice(0, visibleCount);
    const hasMoreProjects = visibleCount < projects.length;

    return (
        <PageSection title="Recent Projects">
            <Paper
                elevation={0}
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: 'repeat(auto-fill, minmax(130px, 1fr))',
                        md: 'repeat(auto-fill, minmax(150px, 1fr))',
                        lg: 'repeat(auto-fill, minmax(170px, 1fr))',
                    },
                    gap: 1.5,
                    overflowY: 'auto',
                    flex: 1,
                    minHeight: 0,
                    alignContent: 'start',
                    borderRadius: 2,
                }}
                className="sleek-scrollbar"
            >
                {isLoading &&
                    [...Array(6)].map((_, idx) => (
                        <Skeleton
                            key={idx}
                            variant="rectangular"
                            height={140}
                            sx={{ borderRadius: 1, transform: 'none' }}
                        />
                    ))}

                {!isLoading && projects.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ gridColumn: '1 / -1', py: 2 }}>
                        No projects found
                    </Typography>
                )}

                {visibleProjects.map((project) => (
                    <CardProjectsListItem
                        key={project._id}
                        project={project}
                        participants={getParticipantIds(project).map((id) => ({
                            id,
                            user: usersById.get(id),
                        }))}
                        isLoadingUsers={isLoadingUsers}
                        isUsersError={isUsersError}
                    />
                ))}

                {hasMoreProjects && (
                    <Button
                        size="small"
                        onClick={() => setVisibleCount((count) => count + PROJECTS_PAGE_SIZE)}
                        sx={{ gridColumn: '1 / -1', justifySelf: 'center' }}
                    >
                        Show 10 more
                    </Button>
                )}
            </Paper>
        </PageSection>
    );
}

export default CardProjects;
