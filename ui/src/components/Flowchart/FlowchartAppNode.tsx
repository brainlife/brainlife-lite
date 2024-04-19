import { Box, Heading } from '@chakra-ui/react';
import { Handle, NodeProps, Position, useStore } from 'reactflow';
import { IDataType } from '../../hooks/useGetDataTypes';
import { IApp } from '../../hooks/useGetPipelines';
import './FlowchartAppNodes.styles.css';
import FlowchartDatatype from './FlowchartDatatype';
import { DATATYPE_NODE_HEIGHT, DATATYPE_NODE_WIDTH } from './utils';

function FlowchartAppNode(node: NodeProps<IApp>) {
    const showContent = useStore((s) => s.transform[2] >= 0.55);

    const { data } = node;

    return (
        <>
            <Box
                width={`${DATATYPE_NODE_WIDTH * 2}px`}
                height={`${DATATYPE_NODE_HEIGHT * 5}px`}
                className="app-node-container"
            >
                <Heading height={`${DATATYPE_NODE_HEIGHT / 2}px`} noOfLines={1} size={showContent ? 'sm' : undefined}>
                    {data._id} {data.name}
                </Heading>
                <Box visibility={showContent ? 'visible' : 'hidden'}>
                    <Box
                        backgroundColor="blue"
                        display="flex"
                        justifyContent={'space-between'}
                        height={`${DATATYPE_NODE_HEIGHT / 2}px`}
                    >
                        <Heading size="xs" width="50%">
                            Input(s)
                        </Heading>
                        <Heading size="xs" width="50%">
                            Output(s)
                        </Heading>
                    </Box>
                    <Box backgroundColor="lightblue" display="flex" height={`${DATATYPE_NODE_HEIGHT * 4}px`}>
                        <Box width="50%">
                            {data.inputs.map((input, index) => {
                                if (!input?.datatype) return <></>;

                                return (
                                    <div key={input._id} style={{ position: 'relative' }}>
                                        <Handle type="target" id={input._id} position={Position.Left} />
                                        <Box>
                                            <FlowchartDatatype
                                                key={input.id || index}
                                                {...(input.datatype as IDataType)}
                                            />
                                        </Box>
                                    </div>
                                );
                            })}
                        </Box>
                        <Box width="50%">
                            {data.outputs.map((output, index) => {
                                if (!output?.datatype) return <></>;

                                return (
                                    <div key={output._id} style={{ position: 'relative' }}>
                                        <Handle type="source" id={output._id} position={Position.Right} />
                                        <Box>
                                            <FlowchartDatatype
                                                key={output.id || index}
                                                {...(output.datatype as IDataType)}
                                            />
                                        </Box>
                                    </div>
                                );
                            })}
                        </Box>
                    </Box>
                </Box>
            </Box>
        </>
    );
}

export default FlowchartAppNode;

// import { Box, Heading } from '@chakra-ui/react';
// import { Handle, NodeProps, Position } from 'reactflow';
// import { IDataType } from '../../hooks/useGetDataTypes';
// import { IApp } from '../../hooks/useGetPipelines';
// import './FlowchartAppNodes.styles.css';
// import FlowchartDatatype from './FlowchartDatatype';
// import { FlowchartNodeType, getHeight, getWidth } from './utils';

// function FlowchartAppNode(node: NodeProps<IApp>) {
//     const { data } = node;
//     return (
//         <>
//             <Box
//                 width={getWidth()}
//                 height={getHeight({ data, type: FlowchartNodeType.AppNode })}
//                 className="app-node-container"
//             >
//                 <Heading noOfLines={1} mb="2" size="sm">
//                     {data._id} {data.name}
//                 </Heading>
//                 <Box display="flex">
//                     <Box mr="20px">
//                         <Heading size="sm" mb="2">
//                             Inputs
//                         </Heading>
//                         <Box>
//                             {data.inputs.map((input, index) => {
//                                 if (!input?.datatype) return <></>;

//                                 return (
//                                     <div key={input._id} style={{ position: 'relative' }}>
//                                         <Handle type="target" id={input._id} position={Position.Left} />
//                                         {input._id}
//                                         <Box mb="1">
//                                             <FlowchartDatatype
//                                                 key={input.id || index}
//                                                 {...(input.datatype as IDataType)}
//                                             />
//                                         </Box>
//                                     </div>
//                                 );
//                             })}
//                         </Box>
//                     </Box>
//                     <Box>
//                         <Heading size="sm" mb="2">
//                             Outputs
//                         </Heading>
//                         <Box>
//                             {data.outputs.map((output, index) => {
//                                 if (!output?.datatype) return <></>;

//                                 return (
//                                     <div key={output._id} style={{ position: 'relative' }}>
//                                         <Handle type="source" id={output._id} position={Position.Right} />
//                                         <Box zIndex="-1" mb="1">
//                                             <FlowchartDatatype
//                                                 key={output.id || index}
//                                                 {...(output.datatype as IDataType)}
//                                             />
//                                         </Box>
//                                     </div>
//                                 );
//                             })}
//                         </Box>
//                     </Box>
//                 </Box>
//             </Box>
//         </>
//     );
// }

// export default FlowchartAppNode;
