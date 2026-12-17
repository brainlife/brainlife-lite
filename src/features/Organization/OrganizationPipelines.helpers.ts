import type { IApp } from '@/domains/app/App.model';
import type { ITaskConfig } from '@/domains/instance/Instance.model';
import { appConfigsAsList } from '@/domains/app/App.helpers';
import type { IStandardStep } from '@/domains/pipeline/standardPipelineQueries';
import { buildRule } from '@/domains/rule/Rule.helpers';
import { composeOutputTag } from '@/domains/rule/Rule.utils';

/**
 * A new step running app with its default settings: every required input, every output the App archives.
 * Built like a project rule, without the project and the subject or session filters.
 */
export function stepFromApp(app: IApp): IStandardStep {
    // the same defaults the project's Add rule form starts from
    const config: ITaskConfig = {};
    for (const { configKey, value } of appConfigsAsList(app)) config[configKey] = value;
    const rule = buildRule(
        app.name ?? '',
        '',
        app,
        config,
        app.inputs.map((input) => ({
            id: input.id,
            extra_datatype_tags: [],
            input_selection: !input.optional,
            input_multicount: input.multi ? 1 : undefined,
            input_tags: [],
        })),
        app.outputs.map((output) => ({
            id: output.id,
            output_tags: [composeOutputTag('')],
            archive: !!output.archive,
            desc: '',
        }))
    );
    const step: IStandardStep = { name: app.name ?? null, app: String(app._id), branch: rule.branch };
    const copy = <K extends keyof IStandardStep>(key: K, value: unknown) => {
        if (value !== undefined) step[key] = value as IStandardStep[K];
    };
    copy('config', rule.config);
    copy('input_tags', rule.input_tags);
    copy('output_tags', rule.output_tags);
    copy('extra_datatype_tags', rule.extra_datatype_tags);
    copy('archive', rule.archive);
    copy('input_multicount', rule.input_multicount);
    return step;
}

/** "3 steps · paused" and the like, for a pipeline row */
export function pipelineSummary(pipeline: { rules: unknown[]; active: boolean; last_error?: string }): string {
    const parts = [`${pipeline.rules.length} ${pipeline.rules.length === 1 ? 'step' : 'steps'}`];
    if (!pipeline.active) parts.push('paused');
    if (pipeline.last_error === 'robot unavailable') parts.push('not running: its robot account is unavailable');
    return parts.join(' · ');
}
