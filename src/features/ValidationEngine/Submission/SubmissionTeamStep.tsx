import { Alert, Button, Link, Stack, TextField } from '@mui/material';
import { engineError } from '@/domains/validation/validationEngine';
import type { ValidationSubmission } from '@/features/ValidationEngine/hooks/useValidationSubmission';

type Props = {
    submission: ValidationSubmission;
    onOpenGuide: () => void;
};

export default function SubmissionTeamStep({ submission, onOpenGuide }: Props) {
    const { team, setTeam, description, setDescription, locked, teamAccess, requestTeamAccess } = submission;
    return (
        <Stack spacing={2}>
            <Link component="button" type="button" onClick={onOpenGuide} sx={{ alignSelf: 'flex-start' }}>
                Benchmark images & full instructions
            </Link>
            <TextField
                label="Team name"
                autoFocus
                value={team}
                disabled={locked}
                required
                inputProps={{ maxLength: 80 }}
                onChange={(event) => setTeam(event.target.value)}
                helperText="Your team name appears on the leaderboard and your private team project."
            />
            <TextField
                label="Description"
                multiline
                minRows={3}
                value={description}
                disabled={locked}
                required
                inputProps={{ maxLength: 5000 }}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe your method. Include any bioRxiv or DOI links you’d like to share with your submission."
                helperText="This description will be shared with your submission."
            />
            {teamAccess.error && <Alert severity="error">{engineError(teamAccess.error)}</Alert>}
            {teamAccess.data?.status === 'required' && (
                <Alert severity="info" action={<Button onClick={requestTeamAccess}>Request access</Button>}>
                    This team already exists. An administrator must approve you before you can submit for it.
                </Alert>
            )}
            {teamAccess.data?.status === 'pending' && (
                <Alert severity="info">
                    Your team membership request is waiting for administrator approval. This page will update when it is
                    approved.
                </Alert>
            )}
            {teamAccess.data?.status === 'rejected' && (
                <Alert severity="warning">
                    Your membership request was not approved. Contact a brainlife.io administrator if this needs to be
                    reviewed.
                </Alert>
            )}
        </Stack>
    );
}
