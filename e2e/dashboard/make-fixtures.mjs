// Builds realistic dashboard fixtures by running part A's real mergeShards on synthetic shards.
// Usage: node e2e/dashboard/make-fixtures.mjs /path/to/warehouse-next-dashboard
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const warehouse = process.argv[2];
if (!warehouse) {
    console.error('usage: node e2e/dashboard/make-fixtures.mjs <path to warehouse-next-dashboard>');
    process.exit(1);
}
const require = createRequire(import.meta.url);
const { mergeShards } = require(path.resolve(warehouse, 'api/lib/dashboard-merge.js'));
const { comboKey } = require(path.resolve(warehouse, 'api/lib/dashboard-extract.js'));

export const PROJECT_ID = '5f1e0a1b2c3d4e5f60718293';
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', PROJECT_ID);

let seed = 20261205;
const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
};
const gauss = () => Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand());
const r = (v, d) => Number(v.toFixed(d));

const DT = {
    tract: '599f305ad1f46fec1759f363',
    parc: '5edd3b77c5972b8c47b3a2c3',
    conmat: '5d34d9f744947d8aea0e0d2f',
    report: '5e56dc330f7fa604cc3cc291',
    dwi: '5c4f6a8ee470ad0045d1e4d8',
};
const DATE = '2026-11-20T10:00:00.000Z';
const NODES = 40;
const TRACTS = [
    'leftArc',
    'rightArc',
    'leftIFOF',
    'rightIFOF',
    'forcepsMajor',
    'forcepsMinor',
    'leftSLF1',
    'rightSLF1',
];
const CORTEX = Array.from(
    { length: 20 },
    (_, i) =>
        `ctx_${['frontal', 'parietal', 'temporal', 'occipital', 'insula'][i % 5]}_${i < 10 ? 'lh' : 'rh'}_${(i % 10 >> 0) + 1}`
);
const SUBCORT = ['Thalamus', 'Caudate', 'Putamen', 'Pallidum', 'Hippocampus', 'Amygdala', 'Accumbens', 'VentralDC'];

const combo = (app_id, app_name, tags) => ({ key: comboKey({ app_id, tags }), app_id, app_name, tags });
const C = {
    tract: combo('app-tractmeasures', 'Tract Profiles', ['wmc']),
    parc: combo('app-parcstats', 'Parcellation Stats', ['freesurfer']),
    conmat: combo('app-conmat', 'Connectome (DKT)', ['dkt']),
    report: combo('app-report', 'QC Report', ['qc']),
};

const subjects = Array.from({ length: 80 }, (_, i) => String(i + 1).padStart(2, '0'));
const multi = new Set(subjects.slice(0, 20)); // two sessions each
const patient = (s) => Number(s) % 2 === 1;
const age = {};
subjects.forEach((s, i) => (age[s] = [7, 31, 58].includes(i) ? 'n/a' : Math.round(20 + rand() * 60)));
const units = []; // {subject, session}
for (const s of subjects) {
    if (multi.has(s)) units.push({ subject: s, session: '1' }, { subject: s, session: '2' });
    else units.push({ subject: s, session: null });
}

const shards = [];
let n = 0;
const shard = (datatype_id, card, c, u, payload, extra = {}) =>
    shards.push({
        version: 1,
        dataset_id: `ds${String(++n).padStart(5, '0')}`,
        datatype_id,
        card,
        subject: u.subject,
        session: u.session,
        combo: c,
        date: DATE,
        payload,
        ...extra,
    });

// tract profiles: smooth bumps, patients have a lower FA mid-tract
const MEASURES = ['ad', 'fa', 'md', 'rd'];
for (const u of units) {
    const off = gauss() * 0.02;
    const aging = typeof age[u.subject] === 'number' ? (age[u.subject] - 50) / 50 : 0;
    const rows = [];
    TRACTS.forEach((t, ti) => {
        const baseFa = 0.42 + (ti % 4) * 0.04;
        for (let k = 0; k < NODES; k++) {
            const x = k / (NODES - 1);
            const bump = Math.sin(Math.PI * x) ** 1.5;
            const dip = patient(u.subject) ? 0.035 * Math.exp(-(((x - 0.5) / 0.22) ** 2)) : 0;
            const fa = baseFa + 0.2 * bump + off - 0.03 * aging - dip + gauss() * 0.004;
            const md = 0.00095 - 0.00018 * bump + 0.0001 * aging + dip * 0.002 - off * 0.002 + gauss() * 0.000008;
            const ad = md * (1 + 1.6 * fa);
            const rd = (3 * md - ad) / 2;
            rows.push({ tract: t, node: k + 1, values: [r(ad, 6), r(fa, 4), r(md, 6), r(rd, 6)] });
        }
    });
    shard(DT.tract, 'tractmeasures', C.tract, u, { measures: MEASURES, rows }, { user_tags: ['final'] });
    // an earlier run of the same App for the first 12 subjects, told apart only by its user tag; it is older, so
    // the unfiltered view keeps the "final" run (no rand(): the other cards' data stay as they were)
    if (Number(u.subject) <= 12) {
        const earlier = rows.map((row) => ({
            ...row,
            values: row.values.map((v, i) => r(v * (i === 1 ? 0.95 : 1.03), 6)),
        }));
        shard(
            DT.tract,
            'tractmeasures',
            C.tract,
            u,
            { measures: MEASURES, rows: earlier },
            {
                user_tags: ['pilot'],
                date: '2026-10-01T10:00:00.000Z',
            }
        );
    }
}

// parc-stats
for (const u of units) {
    const vol = 1 + gauss() * 0.05 - (typeof age[u.subject] === 'number' ? (age[u.subject] - 50) / 600 : 0);
    const th = (i) => 2.5 + 0.3 * Math.sin(i) + gauss() * 0.08 - (patient(u.subject) ? 0.06 : 0);
    shard(DT.parc, 'parcstats', C.parc, u, {
        tables: {
            cortex: {
                measures: ['thickness', 'volume'],
                rows: CORTEX.map((roi, i) => ({ roi, values: [r(th(i), 3), r((5000 + 300 * (i % 7)) * vol, 1)] })),
            },
            subcortical: {
                measures: ['thickness', 'volume'],
                rows: SUBCORT.map((roi, i) => ({ roi, values: [r(th(i * 2) - 0.3, 3), r((3000 + 500 * i) * vol, 1)] })),
            },
        },
    });
}

// conmat: 30-node stack for everyone, a second 12-node label set for 5 subjects
const labelsBig = Array.from({ length: 30 }, (_, i) => `${i < 15 ? 'L' : 'R'}_Region${(i % 15) + 1}`);
const labelsSmall = Array.from({ length: 12 }, (_, i) => `Net${i + 1}`);
const hash = (l) => createHash('sha1').update(JSON.stringify(l)).digest('hex');
function matrices(size, u) {
    const count = [];
    const dens = [];
    const p = patient(u.subject) ? 0.9 : 1;
    for (let i = 0; i < size; i++)
        for (let j = 0; j < size; j++) {
            const base = i === j ? 0 : 400 * Math.exp(-Math.abs(i - j) / 4) * p;
            const v = Math.max(0, Math.round(base * (1 + gauss() * 0.2)));
            count.push(v);
            dens.push(r(i === j ? 0 : (v / 1000) * (1 + gauss() * 0.01), 4));
        }
    return { count: { n: size, values: count }, density: { n: size, values: dens } };
}
units.forEach((u) =>
    shard(DT.conmat, 'conmat', C.conmat, u, {
        labels: labelsBig,
        labelHash: hash(labelsBig),
        matrices: matrices(30, u),
    })
);
units
    .filter((u) => u.session !== '2')
    .slice(60, 65)
    .forEach((u) =>
        shard(DT.conmat, 'conmat', C.conmat, u, {
            labels: labelsSmall,
            labelHash: hash(labelsSmall),
            matrices: matrices(12, u),
        })
    );

// reports: 70 of 80 subjects
const missingReport = new Set(subjects.filter((_, i) => i >= 70));
for (const s of subjects.filter((x) => !missingReport.has(x))) {
    shard(DT.report, 'reports', C.report, { subject: s, session: null }, { index: 'index.html' });
}

// coverage
const datatypes = [
    { _id: DT.tract, name: 'neuro/tractmeasures' },
    { _id: DT.parc, name: 'neuro/parc-stats' },
    { _id: DT.conmat, name: 'neuro/conmat' },
    { _id: DT.report, name: 'report/html' },
    { _id: DT.dwi, name: 'neuro/dwi' },
];
const datasets = [];
for (const s of subjects) {
    datasets.push({ subject: s, datatype_id: DT.tract, hasSecondary: true });
    datasets.push({ subject: s, datatype_id: DT.parc, hasSecondary: true });
    datasets.push({ subject: s, datatype_id: DT.conmat, hasSecondary: true });
    if (!missingReport.has(s)) datasets.push({ subject: s, datatype_id: DT.report, hasSecondary: true });
    if (Number(s) <= 60) datasets.push({ subject: s, datatype_id: DT.dwi, hasSecondary: false });
}

const files = mergeShards(shards, { datasets, datatypes }, DATE);

rmSync(out, { recursive: true, force: true });
let total = 0;
const put = (rel, data) => {
    const f = path.join(out, rel);
    mkdirSync(path.dirname(f), { recursive: true });
    const buf = Buffer.isBuffer(data) ? data : Buffer.from(typeof data === 'string' ? data : JSON.stringify(data));
    writeFileSync(f, buf);
    total += buf.length;
};
for (const [rel, data] of files) put(rel, data);

put('participants.json', {
    columns: {
        group: { LongName: 'Group', Levels: { patient: 'Patient', control: 'Control' } },
        sex: { LongName: 'Sex', Levels: { M: 'Male', F: 'Female' } },
        age: { LongName: 'Age', Units: 'years' },
    },
    project: PROJECT_ID,
    subjects: subjects.map((s, i) => ({
        participant_id: `sub-${s}`,
        group: patient(s) ? 'patient' : 'control',
        sex: i % 3 === 0 ? 'F' : i % 2 ? 'M' : 'F',
        age: age[s],
    })),
});

// report files: ids of the report datasets, an html page and a tiny png
put(
    'report/index.html',
    `<!doctype html><html><head><meta charset="utf-8"><title>QC</title>
<style>body{font-family:sans-serif;margin:24px}</style></head><body>
<h1>Quality report for {{id}}</h1><p>Tract overlay and registration check.</p>
<img src="fig.png" alt="figure" width="360"></body></html>`
);
function png(w, h) {
    const raw = Buffer.alloc((w * 3 + 1) * h);
    for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
            const o = y * (w * 3 + 1);
            raw[o + 1 + x * 3] = (x * 255) / w;
            raw[o + 2 + x * 3] = (y * 255) / h;
            raw[o + 3 + x * 3] = 160;
        }
    const crcTable = Array.from({ length: 256 }, (_, n2) => {
        let c = n2;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        return c >>> 0;
    });
    const crc = (b) => {
        let c = 0xffffffff;
        for (const byte of b) c = crcTable[(c ^ byte) & 255] ^ (c >>> 8);
        return (c ^ 0xffffffff) >>> 0;
    };
    const chunk = (type, data) => {
        const len = Buffer.alloc(4);
        len.writeUInt32BE(data.length);
        const body = Buffer.concat([Buffer.from(type), data]);
        const c = Buffer.alloc(4);
        c.writeUInt32BE(crc(body));
        return Buffer.concat([len, body, c]);
    };
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(w, 0);
    ihdr.writeUInt32BE(h, 4);
    ihdr[8] = 8;
    ihdr[9] = 2;
    return Buffer.concat([
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
        chunk('IHDR', ihdr),
        chunk('IDAT', zlib.deflateSync(raw)),
        chunk('IEND', Buffer.alloc(0)),
    ]);
}
put('report/fig.png', png(120, 80));
console.log(`wrote ${files.size + 4} files, ${(total / 1e6).toFixed(2)} MB to ${out}`);
