import { IApp } from '@/domains/app/App.model';
import { getId } from '@/lib/mongoId';
import { datatypesAreCompatible } from '@/domains/datatype/datatypeCompatibility';
import type { ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';

export function dataNodeMatchesAppInput(input: IApp['inputs'][0], node: ProcessGraphDataNode): boolean {
    const inputDatatypeId = getId(input.datatype);
    if (!inputDatatypeId || !node.datatypeId) return false;
    return datatypesAreCompatible(
        {
            datatype: inputDatatypeId,
            datatypeTags: input.datatype_tags || [],
        },
        {
            datatype: node.datatypeId,
            datatypeTags: node.datatypeTags || [],
        },
        false
    );
}

export function getCompatibleDataNodesForAppInput(
    input: IApp['inputs'][0],
    dataNodes: ProcessGraphDataNode[]
): ProcessGraphDataNode[] {
    return dataNodes.filter((node) => dataNodeMatchesAppInput(input, node));
}

export function getIncompatibleAppIds(apps: IApp[], dataNodes: ProcessGraphDataNode[]): Set<string> {
    const disabledAppIds = new Set<string>();

    for (const app of apps) {
        if (app.inputs.length === 0) {
            disabledAppIds.add(app._id);
            continue;
        }

        if (
            app.inputs.every((input) => input.optional) &&
            !app.inputs.some((input) => dataNodes.some((node) => dataNodeMatchesAppInput(input, node)))
        ) {
            disabledAppIds.add(app._id);
            continue;
        }

        for (const input of app.inputs) {
            if (input.optional) continue;
            if (!dataNodes.some((node) => dataNodeMatchesAppInput(input, node))) {
                disabledAppIds.add(app._id);
                break;
            }
        }
    }

    return disabledAppIds;
}
