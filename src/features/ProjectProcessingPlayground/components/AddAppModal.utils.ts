import { IApp } from '@/models/App.model';

export const appConfigsAsList = (app: IApp) => {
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

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const appConfigs = configsAsList
        .map(([key, value]) => {
            return {
                configKey: key,
                config: value,
                value: value.default,
            };
        })
        .sort((a, b) => ((a.config._order || 0) > (b.config._order || 0) ? 1 : -1));
    return appConfigs;
};
