import { Box, FormControl, Input, Select, Text } from '@chakra-ui/react';
import { Experimental_CssVarsProvider, Pagination } from '@mui/material';
import { PropsWithChildren, useState } from 'react';

function ProjectWorkflowDataTablePagination({
    children,
    pageIndex,
    totalPages,
    onPaginate,
}: PropsWithChildren<{
    pageIndex: number;
    totalPages: number;
    onPaginate: (index: number) => void;
    onRowChange: (index: number) => void;
}>) {
    return (
        <Box>
            <Box my="4">
                <Experimental_CssVarsProvider>
                    <Pagination
                        count={totalPages}
                        boundaryCount={2}
                        siblingCount={2}
                        page={pageIndex + 1}
                        onChange={(e, value) => onPaginate(value - 1)}
                    />
                </Experimental_CssVarsProvider>
            </Box>

            {children}

            <Box position="sticky" bottom="0" bgColor="currBgColor" height="80px">
                <Box display="flex" alignItems="center" w="100%" h="100%" px="4">
                    <Box mr="10">
                        <Text whiteSpace="nowrap" fontSize="sm">
                            Page {pageIndex + 1} of {totalPages}
                        </Text>
                    </Box>
                    <Box mr="10" display="flex" alignItems="center">
                        <Text mr="2" fontSize="sm" whiteSpace="nowrap">
                            Go to page
                        </Text>
                        <FormControl w="100px">
                            <Input value={pageIndex + 1} />
                        </FormControl>
                    </Box>
                    <Box display="flex" alignItems="center">
                        <Text mr="2" fontSize="sm" whiteSpace="nowrap">
                            Rows per page
                        </Text>
                        <Select>
                            <option>10</option>
                            <option>20</option>
                            <option>50</option>
                            <option>100</option>
                        </Select>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectWorkflowDataTablePagination;
