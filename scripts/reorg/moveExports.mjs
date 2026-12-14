import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { newSpecifier, resolveSpecifier } from './movePaths.mjs';

const SEARCH_ROOTS = ['src', 'tests', 'e2e'];

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

function importText(names, specifier, typeOnly) {
    return `import ${typeOnly ? 'type ' : ''}{ ${names.join(', ')} } from '${specifier}';`;
}

function specifierText(element) {
    const name = element.propertyName ? `${element.propertyName.text} as ${element.name.text}` : element.name.text;
    return element.isTypeOnly ? `type ${name}` : name;
}

/**
 * Rewrites every named import of the given exports so it points at their new file.
 * The declarations themselves are moved by hand; this only fixes the importers.
 * `moves` is a list of `{ symbols, from, to }` with repo-relative file paths.
 */
export function moveExports(moves) {
    for (const move of moves) {
        if (!fs.existsSync(move.to)) throw new Error(`Move the declarations into ${move.to} before running this`);
    }
    const sourceFiles = git('ls-files', ...SEARCH_ROOTS)
        .split('\n')
        .filter((file) => /\.(ts|tsx)$/.test(file));

    const rewritten = [];
    const mocksToCheck = [];
    for (const importer of sourceFiles) {
        const original = fs.readFileSync(importer, 'utf8');
        const source = ts.createSourceFile(importer, original, ts.ScriptTarget.Latest, true);
        const edits = [];
        const added = new Map();

        for (const statement of source.statements) {
            if (!ts.isImportDeclaration(statement)) continue;
            const target = resolveSpecifier(importer, statement.moduleSpecifier.text);
            const bindings = statement.importClause?.namedBindings;
            if (!target || !bindings || !ts.isNamedImports(bindings)) continue;

            const kept = [];
            const movedByTarget = new Map();
            for (const element of bindings.elements) {
                const exportedName = (element.propertyName ?? element.name).text;
                const move = moves.find((entry) => entry.from === target && entry.symbols.includes(exportedName));
                if (!move) kept.push(element);
                else if (move.to !== importer) {
                    if (!movedByTarget.has(move.to)) movedByTarget.set(move.to, []);
                    movedByTarget.get(move.to).push(specifierText(element));
                }
            }
            if (kept.length === bindings.elements.length) continue;

            const typeOnly = statement.importClause.isTypeOnly;
            const defaultName = statement.importClause.name?.text;
            const specifier = statement.moduleSpecifier.text;
            let replacement = '';
            if (kept.length > 0 || defaultName) {
                const parts = [defaultName, kept.length > 0 ? `{ ${kept.map(specifierText).join(', ')} }` : null];
                replacement = `import ${typeOnly ? 'type ' : ''}${parts.filter(Boolean).join(', ')} from '${specifier}';`;
            }
            for (const [to, names] of movedByTarget) {
                const key = `${typeOnly ? 'type ' : ''}${newSpecifier(importer, to, specifier)}`;
                if (!added.has(key))
                    added.set(key, { names: [], specifier: newSpecifier(importer, to, specifier), typeOnly });
                added.get(key).names.push(...names);
            }
            const end = statement.getEnd() + (replacement === '' && original[statement.getEnd()] === '\n' ? 1 : 0);
            edits.push({ start: statement.getStart(source), end, text: replacement });
        }

        const mocksMovedModule = moves.some((move) =>
            new RegExp(`vi\\.mock\\([^)]*${path.posix.basename(move.from).replace(/\.tsx?$/, '')}['"]`).test(original)
        );
        if (mocksMovedModule) mocksToCheck.push(importer);
        if (edits.length === 0) continue;

        let updated = original;
        for (const edit of [...edits].reverse()) {
            updated = updated.slice(0, edit.start) + edit.text + updated.slice(edit.end);
        }
        const firstEdit = edits[0];
        const insertAt = firstEdit.start;
        const addedLines = [...added.values()].map(
            ({ names, specifier, typeOnly }) => `${importText(names, specifier, typeOnly)}\n`
        );
        updated = updated.slice(0, insertAt) + addedLines.join('') + updated.slice(insertAt);

        fs.writeFileSync(importer, updated);
        rewritten.push(importer);
    }

    console.log(`Rewrote imports in ${rewritten.length} files:`);
    for (const file of rewritten) console.log(`  ${file}`);
    if (mocksToCheck.length > 0) {
        console.log('Check these vi.mock calls by hand:');
        for (const file of mocksToCheck) console.log(`  ${file}`);
    }
    if (rewritten.length > 0) {
        execFileSync('npx', ['prettier', '--write', '--log-level', 'warn', ...rewritten], { stdio: 'inherit' });
    }
}
