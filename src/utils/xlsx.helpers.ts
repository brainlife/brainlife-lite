import JSZip from 'jszip';

export type SheetValue = string | number | boolean | null | undefined;

export interface Sheet {
    name: string;
    header: string[];
    rows: SheetValue[][];
}

const XML_HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const MAIN_NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const REL_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PACKAGE_REL_NS = 'http://schemas.openxmlformats.org/package/2006/relationships';

function escapeXml(text: string): string {
    return (
        text
            // characters XML 1.0 does not allow
            // eslint-disable-next-line no-control-regex
            .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
    );
}

/** 0 → A, 25 → Z, 26 → AA */
export function columnName(index: number): string {
    let name = '';
    for (let rest = index + 1; rest > 0; rest = Math.floor((rest - 1) / 26)) {
        name = String.fromCharCode(65 + ((rest - 1) % 26)) + name;
    }
    return name;
}

/** Excel sheet names: at most 31 characters, none of \ / ? * [ ] :, unique within the workbook. */
export function sheetNames(names: string[]): string[] {
    const used = new Set<string>();
    return names.map((name) => {
        const base = name.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31) || 'Sheet';
        let unique = base;
        for (let count = 2; used.has(unique.toLowerCase()); count++) {
            unique = `${base.slice(0, 31 - String(count).length - 1)} ${count}`;
        }
        used.add(unique.toLowerCase());
        return unique;
    });
}

function cellXml(value: SheetValue, ref: string, style: string): string {
    if (value === null || value === undefined || value === '') return '';
    if (typeof value === 'number') {
        if (!Number.isFinite(value)) return '';
        // whole numbers in format "0", so byte counts aren't shown as 8.69E+13
        const numberStyle = style || (Number.isInteger(value) ? ' s="2"' : '');
        return `<c r="${ref}"${numberStyle}><v>${value}</v></c>`;
    }
    if (typeof value === 'boolean') return `<c r="${ref}"${style} t="b"><v>${value ? 1 : 0}</v></c>`;
    return `<c r="${ref}"${style} t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
}

function worksheetXml({ header, rows }: Sheet): string {
    const table = [header, ...rows];
    // each column as wide as its longest value, within 8–60 characters
    const colXml = header.map((_, column) => {
        const longest = Math.max(...table.map((row) => String(row[column] ?? '').length));
        const width = Math.min(60, Math.max(8, longest + 2));
        return `<col min="${column + 1}" max="${column + 1}" width="${width}" customWidth="1"/>`;
    });
    const rowXml = table.map((row, rowIndex) => {
        const style = rowIndex === 0 ? ' s="1"' : '';
        const cells = row.map((value, column) => cellXml(value, `${columnName(column)}${rowIndex + 1}`, style));
        return `<row r="${rowIndex + 1}">${cells.join('')}</row>`;
    });
    return (
        `${XML_HEADER}<worksheet xmlns="${MAIN_NS}"><cols>${colXml.join('')}</cols>` +
        `<sheetData>${rowXml.join('')}</sheetData></worksheet>`
    );
}

/** An .xlsx workbook with one sheet per entry: bold header row, columns sized to their content, strings inline. */
export function toXlsx(sheets: Sheet[]): Promise<Uint8Array> {
    const zip = new JSZip();
    const names = sheetNames(sheets.map((sheet) => sheet.name));
    const sheetFiles = sheets.map((_, index) => `sheet${index + 1}.xml`);

    zip.file(
        '[Content_Types].xml',
        `${XML_HEADER}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
            '<Default Extension="xml" ContentType="application/xml"/>' +
            '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
            '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
            sheetFiles
                .map(
                    (file) =>
                        `<Override PartName="/xl/worksheets/${file}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
                )
                .join('') +
            '</Types>'
    );
    zip.file(
        '_rels/.rels',
        `${XML_HEADER}<Relationships xmlns="${PACKAGE_REL_NS}">` +
            `<Relationship Id="rId1" Type="${REL_NS}/officeDocument" Target="xl/workbook.xml"/>` +
            '</Relationships>'
    );
    zip.file(
        'xl/workbook.xml',
        `${XML_HEADER}<workbook xmlns="${MAIN_NS}" xmlns:r="${REL_NS}"><sheets>` +
            names
                .map(
                    (name, index) => `<sheet name="${escapeXml(name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`
                )
                .join('') +
            '</sheets></workbook>'
    );
    zip.file(
        'xl/_rels/workbook.xml.rels',
        `${XML_HEADER}<Relationships xmlns="${PACKAGE_REL_NS}">` +
            sheetFiles
                .map(
                    (file, index) =>
                        `<Relationship Id="rId${index + 1}" Type="${REL_NS}/worksheet" Target="worksheets/${file}"/>`
                )
                .join('') +
            `<Relationship Id="rId${sheets.length + 1}" Type="${REL_NS}/styles" Target="styles.xml"/>` +
            '</Relationships>'
    );
    zip.file(
        'xl/styles.xml',
        `${XML_HEADER}<styleSheet xmlns="${MAIN_NS}">` +
            '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
            '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
            '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
            '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
            '<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
            '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
            '<xf numFmtId="1" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>' +
            '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
            '</styleSheet>'
    );
    sheets.forEach((sheet, index) => zip.file(`xl/worksheets/${sheetFiles[index]}`, worksheetXml(sheet)));

    return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

export function downloadFile(filename: string, content: BlobPart, type: string) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
}
