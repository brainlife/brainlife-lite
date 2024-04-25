import { Box, Button, Divider } from '@chakra-ui/react';
import { List, Upload } from 'lucide-react';

function UploadData({ onPrevious, onNext }: { onPrevious: () => void; onNext: () => void }) {
    return (
        <Box my={6} display="flex" justifyContent="space-between" height="50vh">
            <Box flexGrow="1" display="flex" justifyContent="center" alignItems="center">
                <Button colorScheme="green" size="lg" leftIcon={<Upload />}>
                    Upload your data
                </Button>
            </Box>
            <Box width="20px" height="100%" display="flex" flexDirection="column" alignItems="center">
                <Divider orientation="vertical" />
                <Box fontSize="xl" my="4">
                    or
                </Box>
                <Divider orientation="vertical" />
            </Box>
            <Box flexGrow="1" display="flex" justifyContent="center" alignItems="center">
                <Button size="lg" leftIcon={<List />} colorScheme="blue">
                    Select existing dataset
                </Button>
            </Box>{' '}
            <Box
                position="fixed"
                left={0}
                width="100%"
                px=""
                bottom={0}
                padding={{
                    base: '0.5rem 2rem',
                    md: '0.5rem 6rem',
                    lg: '0.5rem 8rem',
                    xl: '0.5rem 10rem',
                }}
            >
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                        <Button width="200px" colorScheme="orange" onClick={() => onPrevious()}>
                            PREVIOUS
                        </Button>
                    </Box>
                    <Box display="flex" alignItems="center">
                        <Button onClick={() => onNext()} size="md" variant="solid" width="200px" colorScheme="green">
                            FINISH
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default UploadData;
