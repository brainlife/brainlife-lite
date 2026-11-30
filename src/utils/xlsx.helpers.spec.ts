import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { columnName, sheetNames, toXlsx } from './xlsx.helpers';

describe('columnName', () => {
    it('counts A to Z, then AA', () => {
        expect([0, 1, 25, 26, 27, 51, 52, 701, 702].map(columnName)).toEqual([
            'A',
            'B',
            'Z',
            'AA',
            'AB',
            'AZ',
            'BA',
            'ZZ',
            'AAA',
        ]);
    });
});

describe('sheetNames', () => {
    it('drops characters Excel forbids, trims to 31 and keeps names unique', () => {
        expect(sheetNames(['Runs / month', 'A'.repeat(40), 'Runs   month', ''])).toEqual([
            'Runs   month',
            'A'.repeat(31),
            'Runs   month 2',
            'Sheet',
        ]);
    });
});

describe('toXlsx', () => {
    it('writes one worksheet per sheet with a bold header and typed cells', async () => {
        const zip = await JSZip.loadAsync(
            await toXlsx([
                { name: 'Summary', header: ['metric', 'value'], rows: [['projects', 272]] },
                { name: 'Runs', header: ['month', 'ok'], rows: [['<2026> & "11"', true, null, undefined, 0]] },
            ])
        );

        expect(Object.keys(zip.files)).toEqual(
            expect.arrayContaining([
                '[Content_Types].xml',
                '_rels/.rels',
                'xl/workbook.xml',
                'xl/_rels/workbook.xml.rels',
                'xl/styles.xml',
                'xl/worksheets/sheet1.xml',
                'xl/worksheets/sheet2.xml',
            ])
        );
        const workbook = await zip.file('xl/workbook.xml')!.async('string');
        expect(workbook).toContain('<sheet name="Summary" sheetId="1" r:id="rId1"/>');
        expect(workbook).toContain('<sheet name="Runs" sheetId="2" r:id="rId2"/>');

        const summary = await zip.file('xl/worksheets/sheet1.xml')!.async('string');
        expect(summary).toContain('<c r="A1" s="1" t="inlineStr"><is><t xml:space="preserve">metric</t></is></c>');
        expect(summary).toContain('<c r="B2" s="2"><v>272</v></c>');

        const runs = await zip.file('xl/worksheets/sheet2.xml')!.async('string');
        expect(runs).toContain('<t xml:space="preserve">&lt;2026&gt; &amp; &quot;11&quot;</t>');
        expect(runs).toContain('<c r="B2" t="b"><v>1</v></c>');
        expect(runs).not.toContain('r="C2"');
        expect(runs).not.toContain('r="D2"');
        expect(runs).toContain('<c r="E2" s="2"><v>0</v></c>');
    });
});
