import { ComponentProps } from 'react';
import SidenavListButtonExpanded from './SidenavListButtonExpanded';
import SidenavListButtonMini from './SidenavListButtonMini';

function SidenavListButton({
    sidenavExpanded = true,
    ...props
}: ComponentProps<typeof SidenavListButtonExpanded> & { sidenavExpanded?: boolean }) {
    if (sidenavExpanded) {
        return <SidenavListButtonExpanded {...props} />;
    }

    return <SidenavListButtonMini {...props} />;
}

export default SidenavListButton;
