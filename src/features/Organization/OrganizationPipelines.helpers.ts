import type { IApp } from '@/domains/app/App.model';
import type { ITaskConfig } from '@/domains/instance/Instance.model';
import type { IStandardStep } from '@/domains/pipeline/standardPipelineQueries';
import { buildRuleFormValuesFromApp } from '@/features/ProjectProcessingPipeline/hooks/useAddRuleForm';
import { buildRule } from '@/features/ProjectProcessingPipeline/ProjectProcessingPipeline.helpers';

/**
 * A new step running app with its default settings: every required input, every output the App archives.
 * Built like a project rule, without the project and the subject or session filters.
 */
export function stepFromApp(app: IApp): IStandardStep {
    const form = buildRuleFormValuesFromApp(app);
    const config: ITaskConfig = {};
    for (const { configKey, value } of form.appConfigs) config[configKey] = value;
    const rule = buildRule(
        app.name ?? '',
        '',
        app,
        config,
        form.ruleInputSettings.map(({ input, value }) => ({
            id: input.id,
            extra_datatype_tags: value.filterByExtraDatatypeTags,
            input_selection: value.includeInput,
            input_multicount: value.inputMultiCount,
            input_tags: value.filterByTags,
        })),
        form.ruleOutputSettings.map(({ output, value }) => ({
            id: output.id,
            output_tags: value.outputTagsToAdd,
            archive: value.includeOutput,
            desc: value.description,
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
