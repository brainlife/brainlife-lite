import DatatypeChakra, { IDatatypeDisplay } from './DatatypeChakra';
import { useGetStoreDatatype } from './Flowchart/store/Flowchart.store.getters';

function DatatypeFromStoreChakra({
    datatypeId,
    datatypeTags,
    size,
}: Partial<IDatatypeDisplay> & { datatypeId: string }) {
    const storeDatatype = useGetStoreDatatype(datatypeId);

    if (!storeDatatype) return <></>;

    return (
        <DatatypeChakra
            datatypeTags={datatypeTags || []}
            name={storeDatatype.name || ''}
            supportsJupyterNotebook={storeDatatype.groupAnalysis || false}
            size={size}
            validator={!!storeDatatype.validator}
        />
    );
}

export default DatatypeFromStoreChakra;
