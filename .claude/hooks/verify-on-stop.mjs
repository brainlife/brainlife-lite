// Stop hook: in a linked git worktree (where agents work), refuses to let Claude finish while `npm run verify` fails.
// It skips the main checkout, unchanged branches and states that already passed, and gives up after MAX_BLOCKS failures in a row
// so an agent stuck on a failure it cannot fix still stops and reports. Set CLAUDE_SKIP_VERIFY_ON_STOP=1 to turn it off.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const MAX_BLOCKS = 3;
const OUTPUT_TAIL_LINES = 60;

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();

function stateKey(root) {
    const head = git(root, 'rev-parse', 'HEAD');
    const changes = git(root, 'status', '--porcelain');
    const diff = git(root, 'diff', 'HEAD');
    return createHash('sha256').update(`${head}\n${changes}\n${diff}`).digest('hex');
}

function hasWork(root) {
    if (git(root, 'status', '--porcelain') !== '') return true;
    try {
        return git(root, 'rev-list', '--count', 'origin/main..HEAD') !== '0';
    } catch {
        return true;
    }
}

function main() {
    if (process.env.CLAUDE_SKIP_VERIFY_ON_STOP === '1') return;
    const input = JSON.parse(readFileSync(0, 'utf8'));
    const cwd = input.cwd ?? process.cwd();
    let root;
    try {
        root = git(cwd, 'rev-parse', '--show-toplevel');
    } catch {
        return;
    }
    const isLinkedWorktree = git(root, 'rev-parse', '--git-dir') !== git(root, 'rev-parse', '--git-common-dir');
    if (!isLinkedWorktree || !hasWork(root)) return;

    const passFile = git(root, 'rev-parse', '--git-path', 'claude-verify-pass');
    const blocksFile = git(root, 'rev-parse', '--git-path', 'claude-verify-blocks');
    const key = stateKey(root);
    if (existsSync(passFile) && readFileSync(passFile, 'utf8') === key) return;

    const run = spawnSync('npm', ['run', 'verify'], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
    if (run.status === 0) {
        writeFileSync(passFile, key);
        rmSync(blocksFile, { force: true });
        return;
    }

    const blocks = existsSync(blocksFile) ? Number(readFileSync(blocksFile, 'utf8')) + 1 : 1;
    const tail = `${run.stdout}${run.stderr}`.trim().split('\n').slice(-OUTPUT_TAIL_LINES).join('\n');
    if (blocks > MAX_BLOCKS) {
        rmSync(blocksFile, { force: true });
        process.stdout.write(
            JSON.stringify({
                systemMessage: `npm run verify still fails after ${MAX_BLOCKS} attempts. Report the failure instead of calling the work done.`,
            })
        );
        return;
    }
    writeFileSync(blocksFile, String(blocks));
    process.stdout.write(
        JSON.stringify({
            decision: 'block',
            reason: `npm run verify failed (attempt ${blocks} of ${MAX_BLOCKS}). Fix the cause, then finish. Last lines:\n${tail}`,
        })
    );
}

main();
