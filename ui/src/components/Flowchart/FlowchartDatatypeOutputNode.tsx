import { Handle, NodeProps, Position } from 'reactflow';
import { IDataType } from '../../hooks/useGetDataTypes';
import './FlowchartAppNodes.styles.css';
import FlowchartDatatype from './FlowchartDatatype';

function FlowchartDatatypeOutputNode({ data }: NodeProps<IDataType>) {
    return (
        <>
            <FlowchartDatatype {...data} />
            <Handle type="source" id={data._id} position={Position.Right} />
        </>
    );
}

export default FlowchartDatatypeOutputNode;
