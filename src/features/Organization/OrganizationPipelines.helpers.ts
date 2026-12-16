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

/** Per-input or per-output fields of a step, each keyed by the App's input or output id. */
export type StepIoField =
    | 'input_tags'
    | 'extra_datatype_tags'
    | 'input_multicount'
    | 'input_subject'
    | 'input_session'
    | 'output_tags'
    | 'archive';

/**
 * A saved step (it has a step key) may change only its name, branch and config: warehouse answers 400 to a
 * change of its App, inputs, output tags or archive (api/lib/standard-pipeline.js LOCKED_FIELDS).
 */
export function stepIoLocked(step: IStandardStep): boolean {
    return !!step.step;
}

/** The step with one App setting changed; a number setting typed as text is stored as a number. */
export function withStepConfig(step: IStandardStep, key: string, value: unknown, type?: string): IStandardStep {
    let stored: string | number | boolean =
        typeof value === 'boolean' || typeof value === 'number' ? value : String(value ?? '');
    if (type === 'number' && typeof stored === 'string' && stored.trim() !== '' && !Number.isNaN(Number(stored))) {
        stored = Number(stored);
    }
    return { ...step, config: { ...step.config, [key]: stored } };
}

/** The step with one input's or output's field changed; empty values remove the entry. */
export function withStepIo(step: IStandardStep, field: StepIoField, id: string, value: unknown): IStandardStep {
    const current = { ...((step[field] as Record<string, unknown> | undefined) ?? {}) };
    const empty = value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length);
    if (empty) delete current[id];
    else current[id] = value;
    return { ...step, [field]: current };
}

/** "a, b ,,c" -> ["a", "b", "c"]: tags typed as a comma-separated list */
export function parseTagList(text: string): string[] {
    return text
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
}

/**
 * The value an App setting shows in a step's editor: the step's own, else the App's default. Leaves out inputs
 * and the per-task picks (preferred resource, branch) that the pipeline and the step set elsewhere.
 */
export function stepConfigList(app: IApp, step: IStandardStep) {
    return appConfigsAsList(app)
        .filter(
            ({ configKey, config }) =>
                config.type !== 'input' && configKey !== 'preferredResource' && configKey !== 'githubBranch'
        )
        .map((c) => ({ ...c, value: step.config?.[c.configKey] ?? c.value }));
}
