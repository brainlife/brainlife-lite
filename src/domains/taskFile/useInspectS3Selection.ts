import axiosInstance from '@/app/axios.config';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { useMutation } from '@tanstack/react-query';

export interface S3InspectionSuggestion {
    datatype: IDataType;
    confidence: number;
    mapping: Record<string, { kind: 'object' | 'prefix'; path: string }>;
}

export interface S3InspectionItem {
    path: string;
    kind: 'ome-zarr' | 'zarr' | 'object' | 'unknown-prefix';
    confidence: number;
    evidence: string[];
    metadata?: {
        zarr_version?: number;
        ome_version?: string;
        node_type?: string;
        multiscale?: boolean;
        axes?: string[];
        levels?: string[];
        has_consolidated_metadata?: boolean;
        image_format?: 'tiff' | 'bigtiff';
        byte_order?: 'little-endian' | 'big-endian';
    };
    validation?: {
        ome_zarr?: {
            valid: boolean;
            errors: string[];
            warnings: string[];
        };
        bids?: {
            status: 'compatible' | 'compatible-with-warnings' | 'incompatible' | 'not-detected';
            valid: boolean | null;
            errors: string[];
            warnings: string[];
        } | null;
        tiff?: {
            valid: boolean;
            kind: 'tiff' | 'bigtiff' | null;
            byte_order?: 'little-endian' | 'big-endian';
        };
    };
    suggestions: S3InspectionSuggestion[];
}

export interface S3InspectionResponse {
    inspected: number;
    items: S3InspectionItem[];
    limits: { max_items: number; max_metadata_bytes: number };
}

export default function useInspectS3Selection() {
    return useMutation<
        S3InspectionResponse,
        Error,
        { projectId: string; items: { path: string; type: 'file' | 'folder' }[] }
    >({
        mutationFn: async ({ projectId, items }) => {
            const response = await axiosInstance.post<S3InspectionResponse>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}files/${projectId}/inspect-selection`,
                { items: items.map(({ path, type }) => ({ path, type })) }
            );
            return response.data;
        },
    });
}
