import { Alert, Link } from '@mui/material';

/** Shown instead of a generic error when a request was refused because the sign-in is stale. */
function SignInExpiredAlert({ onSignIn }: { onSignIn: () => void }) {
    return (
        <Alert severity="warning">
            Your sign-in has expired.{' '}
            <Link component="button" type="button" variant="body2" onClick={onSignIn}>
                Sign in again.
            </Link>
        </Alert>
    );
}

export default SignInExpiredAlert;
