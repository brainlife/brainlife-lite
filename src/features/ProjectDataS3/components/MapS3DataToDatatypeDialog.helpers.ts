import type { S3VirtualDatasetInput } from '@/domains/dataset/useRegisterS3VirtualDatasets';
import type { IDataType } from '@/domains/datatype/Datatype.model';
import type { S3InspectionItem } from '@/domains/taskFile/useInspectS3Selection';
import type { S3Item } from '../s3.helpers';

export type DatatypeFileSlot = NonNullable<IDataType['files']>[number];

export interface S3DatasetDetails {
    subject: string;
    session: string;
    description: string;
}

export const basename = (path: string) => path.split('/').filter(Boolean).at(-1) || path;

export const getSlotCandidates = (slot: DatatypeFileSlot, items: S3Item[]) =>
    items.filter((item) => item.type === (slot.dirname ? 'folder' : 'file'));

export function initialMapping(datatype: IDataType | null, items: S3Item[]): Record<string, string> {
    return Object.fromEntries(
        (datatype?.files || []).map((slot, index) => {
            const candidates = getSlotCandidates(slot, items);
            const expected = (slot.filename || '').toLowerCase();
            const extension = (slot.ext || '').replace(/^\./, '').toLowerCase();
            const match = candidates.find((item) => {
                const name = item.name.toLowerCase();
                return (expected && name === expected) || (extension && name.endsWith(`.${extension}`));
            });
            return [slot.id || '', (match || candidates[index])?.path || ''];
        })
    );
}

export function getSuggestedMapping(inspection: S3InspectionItem[], items: S3Item[]) {
    const suggestions = inspection.flatMap((item) => item.suggestions || []);
    const best = suggestions.sort((a, b) => b.confidence - a.confidence)[0];
    if (!best?.datatype) return null;
    const suggestedMapping = Object.fromEntries(
        Object.entries(best.mapping || {}).map(([id, value]) => [id, value.path])
    );
    return { datatype: best.datatype, mapping: { ...initialMapping(best.datatype, items), ...suggestedMapping } };
}

export function buildS3VirtualDatasets(
    datatype: IDataType | null,
    mapping: Record<string, string>,
    items: S3Item[],
    { subject, session, description }: S3DatasetDetails
): S3VirtualDatasetInput[] {
    const datatypeFiles = datatype?.files || [];
    if (!datatypeFiles.length) return [];
    const meta = { subject: subject.trim() || undefined, session: session.trim() || undefined };
    if (datatypeFiles.length === 1) {
        const slot = datatypeFiles[0];
        return getSlotCandidates(slot, items).map((item) => ({
            files: [{ id: slot.id || '', path: item.path }],
            desc: description.trim() || basename(item.path),
            meta,
        }));
    }
    return [
        {
            files: datatypeFiles
                .filter((slot) => mapping[slot.id || ''])
                .map((slot) => ({ id: slot.id || '', path: mapping[slot.id || ''] })),
            desc: description.trim() || `${datatype?.name || 'S3'} dataset`,
            meta,
        },
    ];
}

export function getRegistrationError(
    datatypeFiles: DatatypeFileSlot[],
    mapping: Record<string, string>,
    items: S3Item[]
): string {
    if (datatypeFiles.length === 1) {
        const slot = datatypeFiles[0];
        if (getSlotCandidates(slot, items).length === 0) {
            return `Select at least one ${slot.dirname ? 'folder' : 'file'} for this datatype.`;
        }
        return '';
    }
    const missingRequired = datatypeFiles.find((slot) => slot.required && !mapping[slot.id || '']);
    return missingRequired ? `Choose a file or folder for “${missingRequired.id}”.` : '';
}

export function getRegisterErrorMessage(requestError: unknown): string {
    const details = (requestError as { response?: { data?: { message?: string; errors?: string[] } } }).response?.data;
    return details?.errors?.join(', ') || details?.message || 'Could not add the selected data.';
}

const INSPECTION_KIND_LABELS: Record<S3InspectionItem['kind'], string> = {
    'ome-zarr': 'OME-Zarr',
    zarr: 'Zarr',
    object: 'File',
    'unknown-prefix': 'Folder',
};

export const getInspectionKindLabel = (kind: S3InspectionItem['kind']) => INSPECTION_KIND_LABELS[kind] ?? 'Folder';

export function getInspectionChip(result: S3InspectionItem): { color: 'success' | 'warning'; label: string } | null {
    const { validation } = result;
    if (validation?.ome_zarr?.valid) return { color: 'success', label: 'OME-Zarr' };
    if (validation?.tiff?.valid) {
        return { color: 'success', label: validation.tiff.kind === 'bigtiff' ? 'BigTIFF' : 'TIFF' };
    }
    if (validation?.tiff) return { color: 'warning', label: 'Invalid TIFF' };
    if (result.suggestions[0]) return { color: 'success', label: 'Suggested' };
    if (validation?.ome_zarr) return { color: 'warning', label: 'Needs review' };
    return null;
}
