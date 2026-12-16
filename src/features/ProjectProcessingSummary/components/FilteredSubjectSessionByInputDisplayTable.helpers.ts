import { IDatasetWithDatatypeAndUIs } from '@/domains/dataset/datasetQueries';
import { getId } from '@/lib/mongoId';
import { datatypesAreCompatible, tagsMatch } from '@/domains/datatype/datatypeCompatibility';

export function stringMatchesRegex(str: string | undefined, regex: string | undefined) {
    const regexp = new RegExp(regex || '');
    return regexp.test(str || '');
}

export type SubjectSessionInputStatus = 'ambiguous' | 'resolved';

export function getSubjectSessionInputStatus(numIncluded: number): SubjectSessionInputStatus {
    if (numIncluded === 0 || numIncluded === 1) return 'resolved';
    return 'ambiguous';
}

export type SubjectSessionCase = {
    subjectSession: string;
    candidates: {
        numIncluded: number;
        subjectSessionCount: {
            dataset: IDatasetWithDatatypeAndUIs;
            included: boolean;
        }[];
    };
};

/** Restrict cases to known subject/sessions (e.g. rule-log ambiguous groups) and/or a status chip. */
export function selectSubjectSessionCases(
    cases: SubjectSessionCase[],
    options?: {
        subjectSessionIds?: string[];
        statusFilter?: SubjectSessionInputStatus;
    }
): SubjectSessionCase[] {
    let result = cases;
    if (options?.subjectSessionIds) {
        const byId = new Map(cases.map((entry) => [entry.subjectSession, entry]));
        result = options.subjectSessionIds.map(
            (subjectSession) =>
                byId.get(subjectSession) ?? {
                    subjectSession,
                    candidates: { numIncluded: 0, subjectSessionCount: [] },
                }
        );
    }
    if (options?.statusFilter) {
        result = result.filter(
            ({ candidates }) => getSubjectSessionInputStatus(candidates.numIncluded) === options.statusFilter
        );
    }
    return result;
}

export const getSubjectSessionInclusionStatus = (
    input: { datatypeId: string; datatypeTags: string[] },
    datasets: IDatasetWithDatatypeAndUIs[],
    globalSubjectFilter: string | undefined,
    globalSessionFilter: string | undefined,
    inputSubject: string | undefined,
    inputSession: string | undefined,
    datatypeTagFilters: string[],
    tagFilters: string[]
): {
    subjectSession: string;
    candidates: {
        numIncluded: number;
        subjectSessionCount: {
            dataset: IDatasetWithDatatypeAndUIs;
            included: boolean;
        }[];
    };
}[] => {
    if (!datasets) return [];
    const map = new Map<
        string,
        { numIncluded: number; subjectSessionCount: { dataset: IDatasetWithDatatypeAndUIs; included: boolean }[] }
    >();
    try {
        datasets.forEach((dataset) => {
            if (!dataset.meta?.subject && !dataset.meta?.session) return;

            const datasetDatatypeId = getId(dataset.datatype) || '';
            const datasetDatatypeTags = dataset.datatype_tags || [];

            const sessionString = dataset.meta.session ? `/${dataset.meta.session}` : '';
            const subjectSession = `${dataset.meta.subject || ''}${sessionString}`;

            // if we have filtered it out by global subject/session, then we dont want to show it
            if (globalSubjectFilter && !stringMatchesRegex(dataset.meta.subject, globalSubjectFilter)) return;
            if (globalSessionFilter && !stringMatchesRegex(dataset.meta.session, globalSessionFilter)) return;
            if (inputSubject && !stringMatchesRegex(dataset.meta.subject, inputSubject)) return;
            if (inputSession && !stringMatchesRegex(dataset.meta.session, inputSession)) return;

            // this only yields the statuses for a specific input. If the input doesn't match up for the given subject/session, then we dont want to show it as
            // it isn't relevant
            if (
                !datatypesAreCompatible(
                    { datatype: input.datatypeId, datatypeTags: input.datatypeTags },
                    { datatype: datasetDatatypeId, datatypeTags: datasetDatatypeTags },
                    false
                )
            ) {
                if (map.get(subjectSession) === undefined) {
                    map.set(subjectSession, { numIncluded: 0, subjectSessionCount: [] });
                }
                return;
            }

            // this dataset has passed all the previous filters - it is valid
            let isIncluded = true;
            if (datatypeTagFilters.length > 0) {
                isIncluded = datatypesAreCompatible(
                    { datatype: input.datatypeId, datatypeTags: [...input.datatypeTags, ...datatypeTagFilters] },
                    { datatype: datasetDatatypeId, datatypeTags: datasetDatatypeTags },
                    false
                );
            }
            if (isIncluded && tagFilters.length > 0) {
                isIncluded = tagsMatch(tagFilters, dataset.tags || [], false);
            }

            const subjectSessionFromMap = map.get(subjectSession);
            if (subjectSessionFromMap === undefined) {
                map.set(subjectSession, {
                    subjectSessionCount: [{ dataset, included: isIncluded }],
                    numIncluded: isIncluded ? 1 : 0,
                });
            } else {
                map.set(subjectSession, {
                    subjectSessionCount: [
                        ...subjectSessionFromMap.subjectSessionCount,
                        { dataset, included: isIncluded },
                    ],
                    numIncluded: isIncluded ? ++subjectSessionFromMap.numIncluded : subjectSessionFromMap.numIncluded,
                });
            }
        });

        return Array.from(map).map(([subjectSession, candidates]) => ({
            subjectSession: subjectSession,
            candidates,
        }));
    } catch (error) {
        console.error(error);
        return [];
    }
};
