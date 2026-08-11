import { expect, test } from '@playwright/test';
import { execSync } from 'child_process';
import { existsSync, mkdirSync, readFileSync } from 'fs';

// Records a session replaying at /skai/replay — no backend, no JWT.
// Video lands under test-results/.
//
//   npx playwright test tests/Skai/Replay.spec.ts --project=chromium
//   REPLAY_ID=<id> npx playwright test tests/Skai/Replay.spec.ts --project=chromium
//
// REPLAY_ID targets a src/**/skai-session-<id>.json file (drop a downloaded session
// there); without it the bundled demoSession.json plays.
// ponytail: backend session ids replay in the app too, but this recorder needs the
// local file to know when the replay ends — add an API fetch here if that comes up.

const REPLAY_ID = process.env.REPLAY_ID;
const SPEED = Number(process.env.SPEED) || 1;
const sessionPath = (
    REPLAY_ID
        ? [`src/features/Assistant/demo/skai-session-${REPLAY_ID}.json`]
        : ['src/features/Assistant/demo/default.json']
).find(existsSync);

if (!sessionPath) throw new Error(`No skai-session-${REPLAY_ID}.json found under src/`);
const demoSession = JSON.parse(readFileSync(sessionPath, 'utf8'));

test.use({
    viewport: { width: 1920, height: 1080 },
    video: { mode: 'on', size: { width: 1920, height: 1080 } },
    storageState: { cookies: [], origins: [] }, // replay is backend-free; no auth state needed
});

// end marker: the last plain word of the final streamed agent answer
const lastAgentText = [...demoSession.history].reverse().find((m) => m.type === 'TEXT' && m.author === 'AGENT');
const lastWord = String(lastAgentText?.content ?? '')
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]{4,}$/.test(w))
    .pop();

let videoPath: string | undefined;
// video-relative clip window: first keystroke (minus a lead-in) → last word (plus a settle)
const clip = { from: 0, to: 0 };

test('session replay', async ({ page }) => {
    test.setTimeout(600_000);
    const started = Date.now(); // ≈ when the video starts capturing
    const at = () => (Date.now() - started) / 1000;

    await page.addInitScript(() => localStorage.setItem('sidenav-expanded-state', 'false'));
    await page.goto(`/skai/replay/${REPLAY_ID ?? ''}?speed=${SPEED}`);

    // typing the first user message is the first visible activity — clip from just before it
    await page.waitForFunction(
        () => Array.from(document.querySelectorAll('textarea')).some((t) => t.value.length > 0),
        null,
        { timeout: 60_000 }
    );
    clip.from = Math.max(0, at() - 0.5);

    await expect(page.getByText(new RegExp(lastWord!)).last()).toBeVisible({ timeout: 600_000 });
    clip.to = at() + 2;

    // let trailing reasoning/panels land in the raw recording (trimmed from the mp4)
    await page.waitForTimeout(8000);

    videoPath = await page.video()?.path();
});

// the webm is only finalized once the context closes, so convert after the test;
// the trim cuts browser startup/page load at the head and the settle wait at the tail
test.afterAll(() => {
    if (!videoPath) return;
    mkdirSync('test-videos', { recursive: true });
    const out = `test-videos/${REPLAY_ID ?? 'demo'}.mp4`;
    execSync(
        `ffmpeg -y -loglevel error -i "${videoPath}" -ss ${clip.from} -to ${clip.to} -c:v libx264 -pix_fmt yuv420p "${out}"`
    );
    console.log(`replay video: ${out} (${(clip.to - clip.from).toFixed(1)}s)`);
});
