import { Alert, Link } from '@mui/material';
import { redirectToBrainlifeLogin } from '@/app/AuthContext.helpers';

/** Shown instead of a generic error when a request was refused because the sign-in is stale. */
function SignInExpiredAlert() {
    return (
        <Alert severity="warning">
            Your sign-in has expired.{' '}
            <Link component="button" type="button" variant="body2" onClick={redirectToBrainlifeLogin}>
                Sign in again.
            </Link>
        </Alert>
    );
}

export default SignInExpiredAlert;
