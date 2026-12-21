import { IDataType, IDatatypeGovernance, IDatatypeStandard } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { getId } from '@/lib/mongoId';

export type DatatypeAppRole = 'input' | 'output' | 'both';

export function getDatatypeAppRole(app: IApp, datatypeId: string): DatatypeAppRole | null {
    const usesInput = (app.inputs ?? []).some((input) => getId(input.datatype) === datatypeId);
    const usesOutput = (app.outputs ?? []).some((output) => getId(output.datatype) === datatypeId);
    if (usesInput && usesOutput) return 'both';
    if (usesInput) return 'input';
    if (usesOutput) return 'output';
    return null;
}

export function getSampleDatasetLabel(dataset: IDataset | undefined, fallbackId: string): string {
    if (!dataset) return fallbackId;
    if (dataset.desc) return dataset.desc;
    const subjectSession = [dataset.meta?.subject, dataset.meta?.session].filter(Boolean).join(' / ');
    return subjectSession || dataset._id || fallbackId;
}

export function getSampleDatasetPath(dataset: IDataset | undefined): string | undefined {
    const datasetId = dataset?._id;
    const projectId = getId(dataset?.project);
    if (!datasetId || !projectId) return undefined;
    return `/projects/${projectId}/data/${datasetId}`;
}

export function getVisualizerLabel(ui: NonNullable<IDataType['uis']>[number]): string {
    if (typeof ui === 'string') return ui;
    return ui.name || ui.ui || ui._id;
}

/** Warehouse UI key for the file browser (`name`: File Viewer). */
export const FILE_VIEWER_UI_KEY = 'raw';

export function getFileViewerId(
    visualizers: { _id: string; ui?: string; name?: string }[] | undefined
): string | undefined {
    return visualizers?.find(
        (visualizer) => visualizer.ui === FILE_VIEWER_UI_KEY || visualizer.name?.trim().toLowerCase() === 'file viewer'
    )?._id;
}

export function canCreateDatatype(warehouseScopes: string[] | undefined): boolean {
    return warehouseScopes?.includes('datatype.create') ?? false;
}

export function canEditDatatype(
    datatype: { admins?: string[] } | undefined,
    userSub: string | number | undefined,
    warehouseScopes: string[] | undefined
): boolean {
    if (!datatype) return false;
    if (warehouseScopes?.includes('admin')) return true;
    const sub = userSub?.toString();
    if (!sub) return false;
    return (datatype.admins ?? []).includes(sub);
}

/** "BIDS (partial) · MNE": BIDS with its relation; a file format by name. */
export function formatStandards(standards: IDatatypeStandard[] | undefined): string {
    return (standards ?? []).map((s) => (s.relation === 'format' ? s.name : `${s.name} (${s.relation})`)).join(' · ');
}

export function formatTier(governance: Pick<IDatatypeGovernance, 'tier' | 'tier_label'> | undefined): string {
    if (!governance?.tier) return '';
    return `Tier ${governance.tier}${governance.tier_label ? `, ${governance.tier_label}` : ''} (default)`;
}

export function formatIdentifiability(identifiability: IDatatypeGovernance['identifiability'] | undefined): string {
    if (!identifiability?.class) return '';
    if (identifiability.class === 'not rated') return 'Not rated by the expert consensus';
    return identifiability.label ? `${identifiability.class} (${identifiability.label})` : identifiability.class;
}

function apps(n: number): string {
    return n ? `${n} App${n === 1 ? '' : 's'}` : 'none';
}

export function formatAppsCount(count: { input: number; output: number } | undefined): string {
    if (!count) return '';
    return `Input to ${apps(count.input)} · output of ${apps(count.output)}`;
}

function withoutId<T extends { _id?: string }>(item: T): Omit<T, '_id'> {
    const { _id, ...rest } = item;
    void _id;
    return rest;
}

/**
 * The datatype as an agent reads it: what it holds and how it may be used, in a fixed order, without internal
 * subdocument ids or interface-only fields (admins, visualizers, samples). Fields the datatype lacks are left out.
 */
export function datatypeSchema(datatype: IDataType): Record<string, unknown> {
    const schema: Record<string, unknown> = { id: datatype._id, name: datatype.name };
    if (datatype.desc) schema.desc = datatype.desc;
    schema.files = (datatype.files ?? []).map(withoutId);
    const tags = (datatype.datatype_tags ?? []).map((tag) => (typeof tag === 'string' ? tag : withoutId(tag)));
    if (tags.length) schema.datatype_tags = tags;
    if (datatype.standards) schema.standards = datatype.standards;
    if (datatype.governance) schema.governance = datatype.governance;
    if (datatype.apps) schema.apps = datatype.apps;
    return schema;
}

export type GovernanceColor = 'success' | 'warning' | 'error' | 'secondary';

/** Tier 1-2 low risk, 3 directly identifiable, 4-5 restricted; grey when unknown. */
export function tierColor(tier: number | undefined): GovernanceColor {
    if (!tier) return 'secondary';
    if (tier <= 2) return 'success';
    return tier === 3 ? 'warning' : 'error';
}

export function identifiabilityColor(cls: string | undefined): GovernanceColor {
    if (cls === 'IDENTIFIABLE') return 'error';
    if (cls === 'DISTINCTIVE') return 'warning';
    if (cls === 'LOW LIKELIHOOD') return 'success';
    return 'secondary';
}
