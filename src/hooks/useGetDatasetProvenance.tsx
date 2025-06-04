import axiosInstance from '@/axios.config';
import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

export interface IProvNodeMeta {
    _important?: boolean;
    _simplified?: boolean;
}

export interface IProvTaskNode {
    idx?: number | string; // this should return from the BE as a number, but the UI may replace it with a string value
    appId?: string;
    desc?: string | null;
    finishDate?: string;
    groupId?: number;
    inputs?: {
        inputId?: string;
        subdir?: string;
        task?: string;
    }[];
    validator?: boolean;
    instanceId?: string;
    name?: string;
    resourceId?: string;
    runtime?: number;
    service?: string;
    serviceBranch?: string;
    taskId?: string;
    type?: 'output' | 'task' | 'dataset';
    user?: {
        email?: string;
        fullname?: string;
        sub?: number;
        username?: string;
    };
    _config?: {
        [key: string]: {
            v: boolean | string | number;
            default: boolean | string | number;
        };
    };
    userId?: string;
}

export interface IProvOutputNode {
    datatype?: { id?: string; name?: string };
    datatypeTags?: string[];
    idx?: number | string; // this should return from the BE as a number, but the UI may replace it with a string value
    outputId?: string;
    subdir?: string;
    tags?: string[];
    type?: 'output' | 'task' | 'dataset';
    _taskId?: string;
    _validatorIdx?: number;
}

export interface IProvDatasetNode {
    createDate?: string;
    datasetId?: string;
    datatype?: { id?: string; name?: string };
    datatypeTags?: string[];
    desc?: string;
    idx?: number | string; // this should return from the BE as a number, but the UI may replace it with a string value
    meta?: {
        [key: string]: string | number | boolean | undefined;
        subject?: string;
        session?: string;
        run?: string;
    };
    project?: {
        name?: string;
        _id?: string;
    };
    sourceDatasetId?: string;
    sourceStorage?: string;
    storage?: string;
    storageLocation?: string;
    tags?: string[];
    type?: 'output' | 'task' | 'dataset';
}

export interface IProv {
    edges: {
        from?: number | string; // this should return from the BE as a number, but the UI may replace it with a string value
        idx?: number | string; // this should return from the BE as a number, but the UI may replace it with a string value
        inputId?: string;
        outputId?: string;
        to?: number | string; // this should return from the BE as a number, but the UI may replace it with a string value
        _output?: number;
        _shortcutEdges?: number[];
        _simplified?: boolean;
        _dataset?: number;
    }[];
    nodes: ((IProvTaskNode | IProvOutputNode | IProvDatasetNode) & IProvNodeMeta)[];
}

function useGetDatasetProvenance(datasetId: string | undefined) {
    return useQuery<AxiosResponse<IProv>, AxiosError, IProv, [string, string | undefined]>({
        queryKey: ['prov2', datasetId],
        queryFn: async () => {
            // this function returns undefined if there's no prov found, so we need to handle that
            const res = await axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/prov2/${datasetId}`);
            return res === undefined ? ({ data: [] } as any) : res;
        },
        enabled: !!datasetId,
        select: (data) => {
            return data.data;
        },
    });
}

export default useGetDatasetProvenance;
