import { matchPath } from 'react-router-dom';

export function isSelected(matchPathArg: string | string[], pathname: string) {
    if (typeof matchPathArg === 'string') {
        return !!matchPath(matchPathArg, pathname);
    } else {
        return matchPathArg.some((path) => !!matchPath(path, pathname));
    }
}
