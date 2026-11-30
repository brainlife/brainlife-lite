import axiosInstance from '@/axios.config';
import { useAuth } from '@/contexts/AuthContext';
import { datasetQueries } from '@/hooks/datasetQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { ILegacyWebSocketMessage, legacyInitWebsocket, legacyUnsubscribeWebsocket } from '@/legacyWebsocketManager';
import { IDataType } from '@/models/App.model';
import { ETaskStatus, IInstance, ITask } from '@/models/Instance.model';
import { IProduct } from '@/models/Product.model';
import { IResource } from '@/models/Resource.model';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import { buildFinalizeUploadPayload, getArchivedDatasetId, IFinalizeUploadInput } from './useUploadDataObject.helpers';

export type UploadStage = 'editing' | 'validating' | 'failed' | 'done';

export interface IFileUpload {
    fileName: string;
    size: number;
    loaded: number;
    uploaded: boolean;
}

const UPLOAD_TASK_MAX_RUNTIME_MS = 600 * 1000;

function getErrorMessage(error: unknown, fallback: string) {
    const axiosError = error as AxiosError<{ message?: string }>;
    return axiosError?.response?.data?.message || (error as Error)?.message || fallback;
}

/**
 * Drives one upload of a single data object from local files, the way the legacy uploader does: files are sent to an
 * `upload` task on the validator's resource, then finalizing starts the validator, and the archive task registers
 * the data object.
 */
function useUploadDataObject(projectId: string | undefined) {
    const { auth } = useAuth();
    const queryClient = useQueryClient();
    const { data: project } = useQuery(projectQueries.detail(projectId));

    const [uploadTask, setUploadTask] = useState<ITask | null>(null);
    const [uploads, setUploads] = useState<Record<string, IFileUpload>>({});
    const [stage, setStage] = useState<UploadStage>('editing');
    const [errors, setErrors] = useState<string[]>([]);
    const [datasetId, setDatasetId] = useState<string | null>(null);

    const instanceIdRef = useRef<string | null>(null);
    const uploadTaskIdRef = useRef<string | null>(null);
    const validationTaskIdRef = useRef<string | null>(null);
    const abortControllers = useRef<Record<string, AbortController>>({});

    const finishWithErrors = useCallback((messages: string[]) => {
        setErrors(messages);
        setStage('failed');
    }, []);

    const loadValidationResult = useCallback(
        async (taskId: string) => {
            const res = await axiosInstance.get<IProduct[]>(`${import.meta.env.VITE_AMARETTI_API_URL}task/product/`, {
                params: { ids: [taskId] },
            });
            const product = res.data[0]?.product;
            if (!product) {
                finishWithErrors([`Validator didn't generate product.json. Please check task: ${taskId}`]);
            } else if (product.errors?.length) {
                finishWithErrors(product.errors);
            }
            // A product without errors means the archive task is registering the data object; wait for its event.
        },
        [finishWithErrors]
    );

    const handleTaskEvent = useCallback(
        ({ msg: task }: ILegacyWebSocketMessage) => {
            if (!task) return;
            if (task._id === uploadTaskIdRef.current) setUploadTask(task);

            const validationTaskId = validationTaskIdRef.current;
            if (!validationTaskId) return;
            if (task._id === validationTaskId) {
                if (task.status === ETaskStatus.FAILED) {
                    finishWithErrors([task.status_msg || `Validation task failed: ${validationTaskId}`]);
                } else if (task.status === ETaskStatus.FINISHED) {
                    loadValidationResult(validationTaskId).catch((error) =>
                        finishWithErrors([getErrorMessage(error, 'Could not read the validation result')])
                    );
                }
            }
            const archivedDatasetId = getArchivedDatasetId(task, validationTaskId);
            if (archivedDatasetId) {
                setDatasetId(archivedDatasetId);
                setStage('done');
                queryClient.invalidateQueries({ queryKey: datasetQueries.all() });
                queryClient.invalidateQueries({ queryKey: projectQueries.detail(projectId).queryKey });
            }
        },
        [finishWithErrors, loadValidationResult, projectId, queryClient]
    );

    const unsubscribe = useCallback(() => {
        if (instanceIdRef.current) legacyUnsubscribeWebsocket(`${instanceIdRef.current}.#`);
    }, []);

    const subscribe = useCallback(
        (instanceId: string) => {
            instanceIdRef.current = instanceId;
            legacyInitWebsocket(
                'wf.task',
                `${instanceId}.#`,
                auth.jwt,
                () => undefined,
                () => undefined,
                () => undefined,
                handleTaskEvent
            );
        },
        [auth.jwt, handleTaskEvent]
    );

    const findOrCreateInstance = useCallback(async (groupId: number) => {
        const name = `upload.${groupId}`; // shared with the CLI uploads (bl data upload and bids upload)
        const existing = await axiosInstance.get<{ instances: IInstance[] }>(
            `${import.meta.env.VITE_AMARETTI_API_URL}instance`,
            { params: { find: JSON.stringify({ name }) } }
        );
        if (existing.data.instances.length > 0) return existing.data.instances[0];
        const created = await axiosInstance.post<IInstance>(`${import.meta.env.VITE_AMARETTI_API_URL}instance`, {
            name,
            group_id: groupId,
        });
        return created.data;
    }, []);

    /** Reserves a place to upload files for the datatype: an upload task on a resource that can run its validator. */
    const prepareUpload = useCallback(
        async (datatype: IDataType) => {
            if (!project) throw new Error('Project is not loaded');
            setUploadTask(null);
            setUploads({});
            uploadTaskIdRef.current = null;

            const instance = await findOrCreateInstance(project.group_id);
            if (!instance._id) throw new Error('Could not create an upload instance');
            if (instanceIdRef.current !== instance._id) {
                unsubscribe();
                subscribe(instance._id);
            }

            const best = await axiosInstance.get<{ resource?: IResource }>(
                `${import.meta.env.VITE_AMARETTI_API_URL}resource/best`,
                { params: { service: datatype.validator, gids: [1] } }
            );
            if (!best.data.resource?._id) {
                throw new Error('The validator service is busy. Please try again later.');
            }

            const res = await axiosInstance.post<{ task: ITask }>(`${import.meta.env.VITE_AMARETTI_API_URL}task`, {
                instance_id: instance._id,
                name: 'upload',
                service: 'brainlife/app-noop',
                config: {},
                preferred_resource_id: best.data.resource._id,
                max_runtime: UPLOAD_TASK_MAX_RUNTIME_MS,
            });
            uploadTaskIdRef.current = res.data.task._id ?? null;
            setUploadTask(res.data.task);
        },
        [findOrCreateInstance, project, subscribe, unsubscribe]
    );

    const clearFile = useCallback((fileId: string) => {
        abortControllers.current[fileId]?.abort();
        delete abortControllers.current[fileId];
        setUploads((prev) => {
            const { [fileId]: removed, ...rest } = prev;
            return removed ? rest : prev;
        });
    }, []);

    const uploadFile = useCallback(
        async (fileId: string, fileName: string, file: File) => {
            const taskId = uploadTaskIdRef.current;
            if (!taskId) throw new Error('Upload is not ready yet');
            const controller = new AbortController();
            abortControllers.current[fileId] = controller;
            setUploads((prev) => ({
                ...prev,
                [fileId]: { fileName: file.name, size: file.size, loaded: 0, uploaded: false },
            }));

            const body = new FormData();
            body.append('file', file);
            try {
                const res = await axiosInstance.post<{ attrs: { size: number } }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}task/upload2/${taskId}`,
                    body,
                    {
                        params: { p: `upload/${fileName}` },
                        signal: controller.signal,
                        onUploadProgress: (event) =>
                            setUploads((prev) =>
                                prev[fileId] ? { ...prev, [fileId]: { ...prev[fileId], loaded: event.loaded } } : prev
                            ),
                    }
                );
                if (res.data.attrs.size !== file.size) {
                    throw new Error(
                        `Failed to upload the entire file. File size: ${file.size}, received file size: ${res.data.attrs.size}`
                    );
                }
                setUploads((prev) => ({ ...prev, [fileId]: { ...prev[fileId], loaded: file.size, uploaded: true } }));
            } catch (error) {
                if (controller.signal.aborted) return;
                clearFile(fileId);
                throw error;
            } finally {
                delete abortControllers.current[fileId];
            }
        },
        [clearFile]
    );

    /** Starts validation. When it passes, the archive task registers the data object and `datasetId` is set. */
    const finalizeUpload = useCallback(
        async ({
            fileIds,
            ...input
        }: Omit<IFinalizeUploadInput, 'taskId' | 'uploadedFileIds'> & { fileIds: string[] }) => {
            const taskId = uploadTaskIdRef.current;
            if (!taskId) throw new Error('Upload is not ready yet');
            setErrors([]);
            setStage('validating');
            // Only files of the current selection count, e.g. not those of another fmap sub-type.
            const uploadedFileIds = fileIds.filter((fileId) => uploads[fileId]?.uploaded);
            try {
                const res = await axiosInstance.post<{ validator_task: ITask }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/finalize-upload`,
                    buildFinalizeUploadPayload({ ...input, taskId, uploadedFileIds })
                );
                validationTaskIdRef.current = res.data.validator_task._id ?? null;
            } catch (error) {
                finishWithErrors([getErrorMessage(error, 'Could not start validation')]);
            }
        },
        [finishWithErrors, uploads]
    );

    /** Back from a failed validation to fix the inputs. The uploaded files stay in place. */
    const retryAfterFailure = useCallback(() => {
        validationTaskIdRef.current = null;
        setErrors([]);
        setStage('editing');
    }, []);

    const reset = useCallback(() => {
        Object.values(abortControllers.current).forEach((controller) => controller.abort());
        abortControllers.current = {};
        unsubscribe();
        instanceIdRef.current = null;
        uploadTaskIdRef.current = null;
        validationTaskIdRef.current = null;
        setUploadTask(null);
        setUploads({});
        setErrors([]);
        setDatasetId(null);
        setStage('editing');
    }, [unsubscribe]);

    useEffect(() => reset, [reset]);

    const isReadyForFiles = uploadTask?.status === ETaskStatus.FINISHED && !!uploadTask.resource_id;

    return {
        stage,
        errors,
        datasetId,
        uploads,
        isReadyForFiles,
        prepareUpload,
        uploadFile,
        clearFile,
        finalizeUpload,
        retryAfterFailure,
        reset,
    };
}

export default useUploadDataObject;
