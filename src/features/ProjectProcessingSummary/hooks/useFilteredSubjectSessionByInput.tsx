import { datasetQueries, IDatasetWithDatatypeAndUIs } from '@/domains/dataset/datasetQueries';
import useModalState from '@/lib/useModalState';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
    getSubjectSessionInclusionStatus,
    selectSubjectSessionCases,
    SubjectSessionInputStatus,
} from '../components/FilteredSubjectSessionByInputDisplayTable.helpers';

export function useFilteredSubjectSessionByInput({
    projectId,
    input,
    globalSessionFilter,
    globalSubjectFilter,
    datatypeTagFilters,
    tagFilters,
    inputSubject,
    inputSession,
    statusFilter,
    subjectSessionIds,
    datasets: datasetsProp,
}: {
    projectId: string;
    input: { datatypeId: string; datatypeTags: string[] };
    datatypeTagFilters: string[];
    tagFilters: string[];
    globalSubjectFilter: string | undefined;
    globalSessionFilter: string | undefined;
    inputSubject: string | undefined;
    inputSession: string | undefined;
    statusFilter?: SubjectSessionInputStatus;
    subjectSessionIds?: string[];
    datasets?: IDatasetWithDatatypeAndUIs[];
}) {
    const {
        data: projectDatasets,
        isLoading,
        isError,
    } = useQuery({
        ...datasetQueries.project.id(projectId, undefined),
        enabled: !datasetsProp && !!projectId,
    });
    const { open, close, isOpen } = useModalState();
    const [selectedDatasetId, setSelectedDatasetId] = useState<string | undefined>(undefined); // for the dataset modal

    const subjectSessionCases = useMemo(() => {
        const datasets = datasetsProp ?? projectDatasets?.datasets ?? [];
        const cases = getSubjectSessionInclusionStatus(
            input,
            datasets,
            globalSubjectFilter,
            globalSessionFilter,
            inputSubject,
            inputSession,
            datatypeTagFilters,
            tagFilters
        );
        return selectSubjectSessionCases(cases, { subjectSessionIds, statusFilter });
    }, [
        datasetsProp,
        datatypeTagFilters,
        globalSessionFilter,
        globalSubjectFilter,
        input,
        inputSession,
        inputSubject,
        projectDatasets?.datasets,
        statusFilter,
        subjectSessionIds,
        tagFilters,
    ]);

    const handleDatasetEditOpen = (datasetId: string | undefined) => {
        setSelectedDatasetId(datasetId);
        open();
    };

    return {
        isLoading: !datasetsProp && isLoading,
        isError: !datasetsProp && isError,
        subjectSessionCases,
        isDatasetModalOpen: (datasetId: string | undefined) => isOpen && selectedDatasetId === datasetId,
        handleDatasetModalClose: close,
        handleDatasetEditOpen,
    };
}
