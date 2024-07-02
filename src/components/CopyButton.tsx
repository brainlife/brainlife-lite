import { IconButton, ResponsiveValue, Tooltip, useToast } from '@chakra-ui/react';
import { CheckIcon, CopyIcon } from 'lucide-react';
import { useState } from 'react';

function CopyButton({
    tooltip,
    textToCopy,
    size = 'sm',
}: {
    textToCopy: string;
    tooltip?: string;
    size?: ResponsiveValue<string>;
}) {
    const [showIsCopied, setShowIsCopied] = useState(false);
    const toast = useToast();

    const handleCopy = () => {
        if (!window.isSecureContext) {
            toast({
                title: 'Could not copy in insecure browser',
                isClosable: true,
                position: 'top-right',
                status: 'warning',
            });
            return;
        }

        navigator.clipboard.writeText(textToCopy);
        setShowIsCopied(true);
        toast({
            title: 'Copied',
            isClosable: true,
            position: 'top-right',
            status: 'success',
        });

        setTimeout(() => {
            setShowIsCopied(false);
        }, 2000);
    };

    return (
        <Tooltip label={tooltip} placement="left">
            <IconButton
                onClick={handleCopy}
                size={size}
                variant={showIsCopied ? 'solid' : 'outline'}
                colorScheme={showIsCopied ? 'green' : 'secondary'}
                aria-label={tooltip || 'copy'}
            >
                {showIsCopied ? <CheckIcon size="18" /> : <CopyIcon size="16" />}
            </IconButton>
        </Tooltip>
    );
}

export default CopyButton;
