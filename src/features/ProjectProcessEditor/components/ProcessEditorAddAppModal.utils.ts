import type { IConfigureAppConfig } from '@/domains/app/ModalFormControlComponent';
import { IApp } from '@/domains/app/App.model';
import { getId } from '@/lib/common';
import { datatypesAreCompatible } from '@/domains/datatype/Datatype.helpers';
import type { ProcessGraphDataNode } from '../processEditor.types';

export function appConfigsAsList(app: IApp): IConfigureAppConfig[] {
    const configsAsList = Object.entries(app.config || {});
    configsAsList.push(
        [
            'preferredResource',
            {
                type: 'preferred-resource',
                default: '',
                optional: true,
                _order: configsAsList.length + 1,
                advanced: true,
            },
        ],
        [
            'githubBranch',
            {
                type: 'github-branch',
                default: app.github_branch || '',
                optional: true,
                _order: configsAsList.length + 2,
                advanced: true,
            },
        ]
    );

    return configsAsList
        .map(([key, value]) => ({
            configKey: key,
            config: value,
            value: value.default,
        }))
        .sort((a, b) => ((a.config._order || 0) > (b.config._order || 0) ? 1 : -1));
}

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
