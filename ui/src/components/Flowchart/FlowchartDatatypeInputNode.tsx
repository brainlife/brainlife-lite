import { Handle, NodeProps, Position } from 'reactflow';
import { IDataType } from '../../hooks/useGetDataTypes';
import './FlowchartAppNodes.styles.css';
import FlowchartDatatype from './FlowchartDatatype';

function FlowchartDatatypeInputNode({ data }: NodeProps<IDataType>) {
    return (
        <>
            <Handle type="target" position={Position.Left} />
            <FlowchartDatatype {...data} />
        </>
    );
}

export default FlowchartDatatypeInputNode;
