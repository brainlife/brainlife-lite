// PreToolUse hook: refuses file-tool edits to verification config, so an agent cannot loosen the gate it is judged by.
// A person can allow these edits for one session, when an issue asks for them, by starting Claude with CLAUDE_ALLOW_CONFIG_EDITS=1.
import { readFileSync } from 'node:fs';

const PROTECTED = [
    /\/\.eslintrc\.cjs$/,
    /\/\.github\/workflows\//,
    /\/vite\.config\.ts$/,
    /\/playwright\.config\.ts$/,
    /\/tsconfig[^/]*\.json$/,
    /\/scripts\/build\.sh$/,
    /\/scripts\/check-[^/]+\.mjs$/,
    /\/scripts\/[^/]+-allowlist\.txt$/,
    /\/\.claude\/settings\.json$/,
    /\/\.claude\/hooks\//,
];

export function isProtected(filePath) {
    const normalized = filePath.replaceAll('\\', '/');
    return PROTECTED.some((pattern) => pattern.test(normalized));
}

function main() {
    if (process.env.CLAUDE_ALLOW_CONFIG_EDITS === '1') return;
    const input = JSON.parse(readFileSync(0, 'utf8'));
    const filePath = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
    if (!filePath || !isProtected(filePath)) return;
    const output = {
        hookSpecificOutput: {
            hookEventName: 'PreToolUse',
            permissionDecision: 'deny',
            permissionDecisionReason:
                `${filePath} is verification config. Fix the code instead of the check. ` +
                'If the issue really asks for this change, stop and ask a person to rerun the session with CLAUDE_ALLOW_CONFIG_EDITS=1.',
        },
    };
    process.stdout.write(JSON.stringify(output));
}

main();
