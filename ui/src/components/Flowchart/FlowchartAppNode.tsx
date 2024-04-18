import { Box, Heading } from '@chakra-ui/react';
import { NodeProps } from 'reactflow';
import { IApp } from '../../hooks/useGetPipelines';
import './FlowchartAppNodes.styles.css';
import { FlowchartNodeType, getHeight, getWidth } from './utils';

function FlowchartAppNode(node: NodeProps<IApp>) {
    const { data } = node;
    return (
        <>
            <Box
                width={getWidth()}
                height={getHeight({ data, type: FlowchartNodeType.AppNode })}
                className="app-node-container"
            >
                <Heading noOfLines={1} mb="4" size="sm">
                    {data.name}
                </Heading>
                <Box display="flex" justifyContent="space-between">
                    {/* <Box mr="20px">
                        <Heading size="sm" mb="2">
                            Inputs
                        </Heading>
                        <Box>
                            {data.inputs.map((input, index) => {
                                if (!input?.datatype) return <></>;

                                return (
                                    <>
                                        <Handle type="target" position={Position.Left} />
                                        <Box mb="1">
                                            <FlowchartDatatype key={input.id || index} {...input.datatype} />
                                        </Box>
                                    </>
                                );
                            })}
                        </Box>
                    </Box>
                    <Box>
                        <Heading size="sm" mb="2">
                            Outputs
                        </Heading>
                        <Box>
                            {data.outputs.map((output, index) => {
                                if (!output?.datatype) return <></>;

                                return (
                                    <Box mb="1">
                                        <FlowchartDatatype key={output.id || index} {...output.datatype} />
                                    </Box>
                                );
                            })}
                        </Box>
                    </Box> */}
                </Box>
            </Box>
        </>
    );
}

export default FlowchartAppNode;
