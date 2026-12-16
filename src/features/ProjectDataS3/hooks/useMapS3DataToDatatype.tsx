import useRegisterS3VirtualDatasets from '@/domains/dataset/useRegisterS3VirtualDatasets';
import { IDataType } from '@/domains/datatype/Datatype.model';
import useInspectS3Selection, { S3InspectionItem } from '@/domains/taskFile/useInspectS3Selection';
import { useEffect, useState } from 'react';
import {
    buildS3VirtualDatasets,
    getRegisterErrorMessage,
    getRegistrationError,
    getSuggestedMapping,
    initialMapping,
} from '../components/MapS3DataToDatatypeDialog.helpers';
import type { S3Item } from '../s3.helpers';

interface UseMapS3DataToDatatypeArgs {
    open: boolean;
    projectId: string;
    items: S3Item[];
    onRegistered: () => void;
}

export default function useMapS3DataToDatatype({ open, projectId, items, onRegistered }: UseMapS3DataToDatatypeArgs) {
    const { mutateAsync, isPending } = useRegisterS3VirtualDatasets();
    const { mutateAsync: inspectSelection, isPending: inspectionPending } = useInspectS3Selection();
    const [datatype, setDatatype] = useState<IDataType | null>(null);
    const [mapping, setMapping] = useState<Record<string, string>>({});
    const [subject, setSubject] = useState('');
    const [session, setSession] = useState('');
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');
    const [registeredCount, setRegisteredCount] = useState<number | null>(null);
    const [inspection, setInspection] = useState<S3InspectionItem[]>([]);
    const [inspectionError, setInspectionError] = useState('');

    const datatypeFiles = datatype?.files || [];

    useEffect(() => {
        if (!open) return;
        setDatatype(null);
        setMapping({});
        setSubject('');
        setSession('');
        setDescription('');
        setError('');
        setRegisteredCount(null);
        setInspection([]);
        setInspectionError('');
        inspectSelection({ projectId, items })
            .then((result) => {
                setInspection(result.items);
                const suggestion = getSuggestedMapping(result.items, items);
                if (suggestion) {
                    setDatatype(suggestion.datatype);
                    setMapping(suggestion.mapping);
                }
            })
            .catch(() =>
                setInspectionError('Automatic inspection was unavailable. You can still map the data manually.')
            );
    }, [inspectSelection, items, open, projectId]);

    const handleDatatypeChange = (next: IDataType | null) => {
        setDatatype(next);
        setMapping(initialMapping(next, items));
        setError('');
    };

    const handleSlotMappingChange = (slotId: string, path: string) =>
        setMapping((prev) => ({ ...prev, [slotId]: path }));

    const handleRegister = async () => {
        if (!datatype?._id) return;
        const registrationError = getRegistrationError(datatypeFiles, mapping, items);
        if (registrationError) {
            setError(registrationError);
            return;
        }
        try {
            const datasets = buildS3VirtualDatasets(datatype, mapping, items, { subject, session, description });
            const result = await mutateAsync({ project: projectId, datatype: datatype._id, datasets });
            setRegisteredCount(result.count);
            onRegistered();
        } catch (requestError: unknown) {
            setError(getRegisterErrorMessage(requestError));
        }
    };

    return {
        datatype,
        datatypeFiles,
        mapping,
        subject,
        session,
        description,
        setSubject,
        setSession,
        setDescription,
        error,
        registeredCount,
        inspection,
        inspectionError,
        inspectionPending,
        isPending,
        handleDatatypeChange,
        handleSlotMappingChange,
        handleRegister,
    };
}
