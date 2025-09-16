import { Button, ButtonProps } from '@mui/material';
import { Link } from 'react-router-dom';

function ButtonThatAcceptsReactRouterDomLink(
    props: ButtonProps<'link', { component: typeof Link; to: string | undefined }>
) {
    return <Button {...props} />;
}

export default ButtonThatAcceptsReactRouterDomLink;
