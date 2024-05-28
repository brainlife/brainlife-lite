import { Handle, Position } from 'reactflow';
import { IDataType } from '../../hooks/useGetDataTypes';
import './FlowchartAppNode.styles.css';
import FlowchartDatatype from './FlowchartDatatype';
function FLowchartDatatypeInputNode(data: IDataType) {
    return (
        <>
            <Handle type="target" id={data._id} position={Position.Left} />
            <FlowchartDatatype {...data} />
        </>
    );
}

export default FLowchartDatatypeInputNode;
