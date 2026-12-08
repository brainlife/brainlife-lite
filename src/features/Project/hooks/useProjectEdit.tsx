import useUpdateProjectById from '@/hooks/useUpdateProjectById';
import { IProject } from '@/models/Project.model';
import { useSnackbar } from 'notistack';
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export type ProjectUserRole = keyof Pick<IProject, 'admins' | 'members' | 'guests'>;

export type ProjectAgreement = NonNullable<IProject['agreements']>[number];

export type ProjectEditFormApi = {
    draft: IProject;
    updateField: <K extends keyof IProject>(field: K, value: IProject[K]) => void;
    addUser: (role: ProjectUserRole, userSub: string) => void;
    removeUser: (role: ProjectUserRole, userSub: string) => void;
    addAgreement: (agreement?: Partial<ProjectAgreement>) => void;
    updateAgreement: (index: number, updates: Partial<ProjectAgreement>) => void;
    removeAgreement: (index: number) => void;
    handleCancel: () => void;
    handleSubmit: () => void;
    isSubmitting: boolean;
    isDirty: boolean;
};

function useProjectEdit(project: IProject | undefined): ProjectEditFormApi | null {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: updateProject, isPending: isSubmitting } = useUpdateProjectById();
    const [draft, setDraft] = useState<IProject | null>(project ?? null);
    const [isDirty, setIsDirty] = useState(false);

    // Reset the draft only when the entity id or version changes, not on refetch (which keeps local edits).
    // While the entity is undefined, keep the last key so the same entity coming back keeps the draft.
    const draftKey = project ? `${project._id}:${project.__v}` : null;
    const [syncedDraftKey, setSyncedDraftKey] = useState(draftKey);
    if (project && draftKey !== syncedDraftKey) {
        setSyncedDraftKey(draftKey);
        setDraft(project);
        setIsDirty(false);
    }

    const updateField = useCallback(<K extends keyof IProject>(field: K, value: IProject[K]) => {
        setIsDirty(true);
        setDraft((current) => (current ? { ...current, [field]: value } : current));
    }, []);

    const addUser = useCallback((role: ProjectUserRole, userSub: string) => {
        if (!userSub) return;
        setDraft((current) => {
            if (!current) return current;
            const currentIds = current[role] ?? [];
            if (currentIds.includes(userSub)) return current;
            return { ...current, [role]: [...currentIds, userSub] };
        });
        setIsDirty(true);
    }, []);

    const removeUser = useCallback(
        (role: ProjectUserRole, userSub: string) => {
            // Owner id is stable for the edit session; keep the snackbar outside setDraft
            // (updaters should stay pure — StrictMode may invoke them twice).
            if (role === 'admins' && userSub === draft?.user_id) {
                enqueueSnackbar({
                    variant: 'error',
                    message: 'The project owner cannot be removed as an admin',
                });
                return;
            }

            setIsDirty(true);
            setDraft((current) => {
                if (!current) return current;
                if (role === 'admins' && userSub === current.user_id) return current;
                return {
                    ...current,
                    [role]: (current[role] ?? []).filter((id) => id !== userSub),
                };
            });
        },
        [draft?.user_id, enqueueSnackbar]
    );

    const addAgreement = useCallback((agreement: Partial<ProjectAgreement> = {}) => {
        setIsDirty(true);
        setDraft((current) => {
            if (!current) return current;
            const agreements = [...(current.agreements ?? []), { agreement: '', ...agreement }];
            return { ...current, agreements };
        });
    }, []);

    const updateAgreement = useCallback((index: number, updates: Partial<ProjectAgreement>) => {
        setIsDirty(true);
        setDraft((current) => {
            if (!current) return current;
            const agreements = (current.agreements ?? []).map((item, agreementIndex) =>
                agreementIndex === index ? { ...item, ...updates } : item
            );
            return { ...current, agreements };
        });
    }, []);

    const removeAgreement = useCallback((index: number) => {
        setIsDirty(true);
        setDraft((current) => {
            if (!current) return current;
            const agreements = (current.agreements ?? []).filter((_, agreementIndex) => agreementIndex !== index);
            return { ...current, agreements };
        });
    }, []);

    const handleCancel = useCallback(() => {
        if (!project) return;
        navigate(`/projects/${project._id}`);
    }, [navigate, project]);

    const handleSubmit = useCallback(() => {
        if (!draft) return;
        if (!draft.name.trim()) {
            enqueueSnackbar({ variant: 'error', message: 'Please enter a project name' });
            return;
        }
        if (!(draft.admins ?? []).length) {
            enqueueSnackbar({ variant: 'error', message: 'Please keep at least one project admin' });
            return;
        }

        updateProject(
            { ...draft, name: draft.name.trim() },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Project updated successfully' });
                    setIsDirty(false);
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error updating this project' });
                },
            }
        );
    }, [draft, enqueueSnackbar, updateProject]);

    if (!draft) return null;

    return {
        draft,
        updateField,
        addUser,
        removeUser,
        addAgreement,
        updateAgreement,
        removeAgreement,
        handleCancel,
        handleSubmit,
        isSubmitting,
        isDirty,
    };
}

export default useProjectEdit;
