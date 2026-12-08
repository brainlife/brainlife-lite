import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { findViolations, parseAddedLines } from './check-guardrails.mjs';

const SCRIPT = resolve(dirname(fileURLToPath(import.meta.url)), 'check-guardrails.mjs');

const patternsFor = (text) => findViolations({ file: 'src/a.ts', line: 1, text }).map((violation) => violation.pattern);

describe('parseAddedLines', () => {
    it('tracks files, hunks and line numbers', () => {
        const diff = [
            'diff --git a/src/a.ts b/src/a.ts',
            '--- a/src/a.ts',
            '+++ b/src/a.ts',
            '@@ -1,0 +2,2 @@',
            '+first',
            '+second',
            '@@ -10,1 +20,1 @@',
            ' context',
            '+third',
            'diff --git a/src/b.ts b/src/b.ts',
            '--- a/src/b.ts',
            '+++ b/src/b.ts',
            '@@ -0,0 +1 @@',
            '+fourth',
        ].join('\n');
        assert.deepEqual(parseAddedLines(diff), [
            { file: 'src/a.ts', line: 2, text: 'first' },
            { file: 'src/a.ts', line: 3, text: 'second' },
            { file: 'src/a.ts', line: 21, text: 'third' },
            { file: 'src/b.ts', line: 1, text: 'fourth' },
        ]);
    });

    it('keeps parsing after an added line that starts with "++ "', () => {
        const diff = ['--- a/src/a.ts', '+++ b/src/a.ts', '@@ -0,0 +1,3 @@', '+first', '+++ note', '+third'].join('\n');
        assert.deepEqual(parseAddedLines(diff), [
            { file: 'src/a.ts', line: 1, text: 'first' },
            { file: 'src/a.ts', line: 2, text: '++ note' },
            { file: 'src/a.ts', line: 3, text: 'third' },
        ]);
    });

    it('handles quoted paths', () => {
        const diff = ['--- "a/src/my file.ts"', '+++ "b/src/my file.ts"', '@@ -0,0 +1 @@', '+x'].join('\n');
        assert.deepEqual(parseAddedLines(diff), [{ file: 'src/my file.ts', line: 1, text: 'x' }]);
    });

    it('ignores deleted files', () => {
        const diff = ['--- a/src/gone.ts', '+++ /dev/null', '@@ -1,2 +0,0 @@', '-it.skip(', '-x'].join('\n');
        assert.deepEqual(parseAddedLines(diff), []);
    });

    it('ignores removed lines', () => {
        const diff = ['--- a/src/a.ts', '+++ b/src/a.ts', '@@ -3,1 +3,0 @@', '-it.skip("x", () => {})'].join('\n');
        assert.deepEqual(parseAddedLines(diff), []);
    });
});

describe('findViolations', () => {
    for (const fn of ['it', 'test', 'describe']) {
        it(`flags ${fn}.skip(`, () => {
            assert.deepEqual(patternsFor(`${fn}.skip('x', () => {});`), ['.skip(']);
        });
        it(`flags ${fn}.only(`, () => {
            assert.deepEqual(patternsFor(`${fn}.only('x', () => {});`), ['.only(']);
        });
    }

    it('flags @ts-ignore and @ts-nocheck', () => {
        assert.deepEqual(patternsFor('// @ts-ignore'), ['@ts-ignore']);
        assert.deepEqual(patternsFor('// @ts-nocheck'), ['@ts-nocheck']);
    });

    it('reports file, line and text', () => {
        assert.deepEqual(findViolations({ file: 'src/a.ts', line: 7, text: 'it.skip("x")' }), [
            { file: 'src/a.ts', line: 7, pattern: '.skip(', text: 'it.skip("x")' },
        ]);
    });

    describe('@ts-expect-error', () => {
        const bare = '@ts-expect-error without description';
        for (const text of [
            '// @ts-expect-error',
            '// @ts-expect-error --',
            '// @ts-expect-error:',
            '// @ts-expect-error -- ',
            '/* @ts-expect-error */',
            '/** @ts-expect-error */',
        ]) {
            it(`flags bare form: ${text}`, () => {
                assert.deepEqual(patternsFor(text), [bare]);
            });
        }
        for (const text of [
            '// @ts-expect-error -- legacy typing',
            '// @ts-expect-error: legacy typing',
            '// @ts-expect-error legacy typing',
            '/* @ts-expect-error legacy typing */',
            '/* note @ts-expect-error legacy typing */',
        ]) {
            it(`allows described form: ${text}`, () => {
                assert.deepEqual(patternsFor(text), []);
            });
        }
        it('flags a block comment with text before */ only when there is no description', () => {
            assert.deepEqual(patternsFor('/* see below @ts-expect-error */'), [bare]);
        });
    });

    describe('skip and only variants', () => {
        for (const text of [
            "test.skip.each([1])('x', () => {});",
            "it.skipIf(cond)('x', () => {});",
            "it.runIf(cond)('x', () => {});",
            "describe.only.each([1])('x', () => {});",
            "it.skip ('x', () => {});",
            "it .only('x', () => {});",
            "it.todo('x');",
            "xit('x', () => {});",
            "xdescribe('x', () => {});",
            "xtest('x', () => {});",
            "fit('x', () => {});",
            "fdescribe('x', () => {});",
            "suite.skip('x', () => {});",
            "bench.only('x', () => {});",
            'page.skip(1);',
        ]) {
            it(`flags ${text}`, () => {
                assert.equal(patternsFor(text).length, 1);
            });
        }
        for (const text of ['const skipped = 1; skipped(2);', 'maxit(3);', 'prefit(4);', 'const fitness = 1;']) {
            it(`ignores ${text}`, () => {
                assert.deepEqual(patternsFor(text), []);
            });
        }
    });

    describe('directive case and descriptions', () => {
        it('flags directives case-insensitively', () => {
            assert.deepEqual(patternsFor('// @TS-NOCHECK'), ['@ts-nocheck']);
            assert.deepEqual(patternsFor('// @Ts-Ignore'), ['@ts-ignore']);
            assert.deepEqual(patternsFor('// @TS-EXPECT-ERROR'), ['@ts-expect-error without description']);
        });
        for (const text of [
            '{/* @ts-expect-error */}',
            '/* @ts-expect-error */ foo();',
            '// @ts-expect-error -',
            '// @ts-expect-error --:',
            '// @ts-expect-error - : -',
        ]) {
            it(`flags bare form: ${text}`, () => {
                assert.deepEqual(patternsFor(text), ['@ts-expect-error without description']);
            });
        }
    });

    it('yields nothing for a clean line', () => {
        assert.deepEqual(patternsFor('const skip = items.filter(Boolean);'), []);
    });
});

describe('check-guardrails CLI', () => {
    let repo;

    const isolatedEnv = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
    const git = (...args) =>
        execFileSync('git', ['-c', 'core.hooksPath=/dev/null', ...args], {
            cwd: repo,
            encoding: 'utf8',
            env: isolatedEnv,
        });
    const write = (file, content) => {
        mkdirSync(dirname(join(repo, file)), { recursive: true });
        writeFileSync(join(repo, file), content);
    };
    const commitAll = (message) => {
        git('add', '-A');
        git('commit', '-q', '-m', message);
    };
    const run = (env = {}) => {
        const childEnv = { ...isolatedEnv, ...env };
        if (!('GUARDRAIL_BASE' in env)) delete childEnv.GUARDRAIL_BASE;
        const result = spawnSync('node', [SCRIPT], { cwd: repo, encoding: 'utf8', env: childEnv });
        return { status: result.status, output: result.stdout + result.stderr };
    };

    beforeEach(() => {
        repo = mkdtempSync(join(tmpdir(), 'guardrails-'));
        git('init', '-q', '-b', 'main');
        git('config', 'user.email', 'test@example.com');
        git('config', 'user.name', 'Test');
        git('config', 'commit.gpgsign', 'false');
        write('src/existing.ts', 'export const a = 1;\n');
        commitAll('initial');
        git('update-ref', 'refs/remotes/origin/main', 'HEAD');
    });

    afterEach(() => {
        rmSync(repo, { recursive: true, force: true });
    });

    it('exits 0 with ok for a clean change', () => {
        write('src/clean.ts', 'export const b = 2;\n');
        commitAll('clean');
        const { status, output } = run();
        assert.equal(status, 0);
        assert.match(output, /guardrails: ok/);
    });

    it('fails a committed it.skip( and names file:line', () => {
        write('src/a.spec.ts', "import x from 'y';\nit.skip('later', () => {});\n");
        commitAll('skip');
        const { status, output } = run();
        assert.equal(status, 1);
        assert.match(output, /src\/a\.spec\.ts:2 {2}\.skip\(/);
    });

    it('fails a violation in a path containing a space', () => {
        write('src/my file.spec.ts', "it.skip('x', () => {});\n");
        commitAll('spaced');
        const { status, output } = run();
        assert.equal(status, 1);
        assert.match(output, /src\/my file\.spec\.ts:1 {2}\.skip\(/);
    });

    it('fails a violation in a non-ASCII path', () => {
        write('src/café.spec.ts', "it.skip('x', () => {});\n");
        commitAll('unicode');
        const { status, output } = run();
        assert.equal(status, 1);
        assert.match(output, /src\/café\.spec\.ts:1 {2}\.skip\(/);
    });

    it('can be imported without a script path', () => {
        const result = spawnSync('node', ['--input-type=module', '-e', `await import(${JSON.stringify(SCRIPT)})`], {
            encoding: 'utf8',
        });
        assert.equal(result.status, 0, result.stderr);
    });

    it('fails an uncommitted change', () => {
        write('src/existing.ts', 'export const a = 1;\n// @ts-ignore\n');
        const { status, output } = run();
        assert.equal(status, 1);
        assert.match(output, /src\/existing\.ts:2 {2}@ts-ignore/);
    });

    it('fails an untracked new file', () => {
        write('tests/new.spec.ts', "describe.only('x', () => {});\n");
        const { status, output } = run();
        assert.equal(status, 1);
        assert.match(output, /tests\/new\.spec\.ts:1 {2}\.only\(/);
    });

    it('passes when a line containing .skip( is removed', () => {
        write('src/old.spec.ts', "it.skip('x', () => {});\n");
        commitAll('add skip on base');
        git('update-ref', 'refs/remotes/origin/main', 'HEAD');
        write('src/old.spec.ts', "it('x', () => {});\n");
        commitAll('unskip');
        const { status, output } = run();
        assert.equal(status, 0, output);
    });

    it('ignores violations outside src/ and tests/', () => {
        write('scripts/x.js', "it.skip('x');\n");
        write('README.md', '// @ts-ignore\n');
        const { status, output } = run();
        assert.equal(status, 0, output);
    });

    it('ignores non-code extensions under src/', () => {
        write('src/notes.md', "it.skip('x');\n// @ts-ignore\n");
        write('src/data.json', '{"a": "it.skip("}\n');
        const { status, output } = run();
        assert.equal(status, 0, output);
    });

    it('excludes earlier violations when GUARDRAIL_BASE is a later commit', () => {
        write('src/a.spec.ts', "it.skip('x', () => {});\n");
        commitAll('skip');
        const later = git('rev-parse', 'HEAD').trim();
        write('src/b.ts', 'export const b = 2;\n');
        commitAll('clean');
        assert.equal(run().status, 1);
        const { status, output } = run({ GUARDRAIL_BASE: later });
        assert.equal(status, 0, output);
        assert.match(output, /guardrails: ok/);
    });

    it('exits 2 without origin/main or GUARDRAIL_BASE', () => {
        git('update-ref', '-d', 'refs/remotes/origin/main');
        const { status, output } = run();
        assert.equal(status, 2);
        assert.match(output, /no base commit/);
    });
});
