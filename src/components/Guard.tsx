import { PropsWithChildren } from 'react';
import { Text } from '@chakra-ui/react';

function Guard({
    children,
    isAllowed,
    renderInstead,
}: PropsWithChildren<{ isAllowed: boolean; renderInstead?: JSX.Element }>) {
    if (!isAllowed) {
        return renderInstead ? (
            <>{renderInstead}</>
        ) : (
            <Text color="error" fontSize="sm">
                You do not have permission to access this.
            </Text>
        );
    }

    return <>{children}</>;
}

export default Guard;
