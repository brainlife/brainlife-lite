import { Typography } from '@mui/material';

export default function RunsNote({ count }: { count: number }) {
    if (count === 0) return null;
    return (
        <Typography variant="caption" color="text.secondary" component="p">
            {count === 1 ? '1 subject had' : `${count} subjects had`} several runs; the newest is used. Pick one of this
            card&apos;s tags to choose between them.
        </Typography>
    );
}
