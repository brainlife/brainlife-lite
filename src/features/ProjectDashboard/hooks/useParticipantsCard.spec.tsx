import { describe, expect, it } from 'vitest';
import { groupSubjects } from '../ProjectDashboard.helpers';
import { deriveParticipantsPanels, type ParticipantsControls } from './useParticipantsCard';

const subjects = ['s0', 's1', 's2', 's3', 's4', 's5'];
const participants = subjects.map((subject, i) => ({
    subject,
    age: 20 + i * 1.5,
    sex: i % 2 ? 'F' : 'M',
    weight: 60.5 + i,
    handed: i % 3 ? 'R' : 'L',
    height: 150.5 + i,
    site: i % 2 ? 'x' : 'y',
    group: i % 2,
}));
const columns = ['age', 'sex', 'weight', 'handed', 'height', 'site', 'group'];

const controls = (over: Partial<ParticipantsControls> = {}): ParticipantsControls => ({
    participants,
    columns,
    splitColumn: null,
    visibleSubjects: (all) => all,
    groupsFor: (subs) => groupSubjects(subs, participants, null, {}),
    isCategorical: (c) => c === 'group',
    ...over,
});

describe('deriveParticipantsPanels', () => {
    it('no split: first two numeric and first two categorical columns, in column order', () => {
        const panels = deriveParticipantsPanels(subjects, controls());
        expect(panels.map((p) => `${p.kind}:${p.column}`)).toEqual([
            'numeric:age',
            'categorical:sex',
            'numeric:weight',
            'categorical:handed',
        ]);
    });

    it('treats few-integer (Levels) columns as categorical', () => {
        const panels = deriveParticipantsPanels(
            subjects,
            controls({ columns: ['group', 'age'], isCategorical: (c) => c === 'group' })
        );
        expect(panels.map((p) => `${p.kind}:${p.column}`)).toEqual(['categorical:group', 'numeric:age']);
    });

    it('split: one panel for the split column over visible subjects only', () => {
        const panels = deriveParticipantsPanels(
            subjects,
            controls({
                splitColumn: 'sex',
                visibleSubjects: (all) => all.slice(0, 4),
                groupsFor: (subs) => groupSubjects(subs, participants, 'sex', { categorical: true }),
            })
        );
        expect(panels).toHaveLength(1);
        const p = panels[0];
        expect(p.kind === 'categorical' && p.levels.map((l) => [l.label, l.count])).toEqual([
            ['F', 2],
            ['M', 2],
        ]);
    });

    it('no participants: no panels', () => {
        expect(deriveParticipantsPanels(subjects, controls({ participants: null }))).toEqual([]);
    });
});

describe('categorical panel with missing values', () => {
    const withGaps = [
        { subject: 's0', sex: 'M' },
        { subject: 's1', sex: 'F' },
        { subject: 's2', sex: 'n/a' },
        { subject: 's3', sex: 'M' },
    ];

    it('leaves missing subjects out of the bars and reports them separately', () => {
        const panels = deriveParticipantsPanels(
            ['s0', 's1', 's2', 's3'],
            controls({
                participants: withGaps,
                columns: ['sex'],
                groupsFor: (subs) => groupSubjects(subs, withGaps, null, {}),
            })
        );
        const panel = panels[0];
        expect(panel.kind === 'categorical' && panel.levels.map((l) => [l.label, l.count])).toEqual([
            ['M', 2],
            ['F', 1],
        ]);
        expect(panel.kind === 'categorical' && panel.missing).toBe(1);
    });
});
