import { Box, Heading } from '@chakra-ui/react';
import { PropsWithChildren } from 'react';

function FormField({
    formLabel = '',
    isRequired = false,
    children,
    subText = '',
}: PropsWithChildren<{ subText?: string | JSX.Element; formLabel?: string; isRequired?: boolean }>) {
    return (
        <Box p="6" py="6" borderRadius="lg" mb="6" bgColor="gray.50">
            {formLabel && (
                <Box mb={subText ? '' : '4'}>
                    {formLabel && (
                        <Heading size="sm" color="primary.500">
                            {formLabel} {isRequired && <span style={{ color: 'salmon' }}>*</span>}
                        </Heading>
                    )}
                    <Box mb="4">{subText}</Box>
                </Box>
            )}
            {children}
        </Box>
    );
}

export default FormField;
