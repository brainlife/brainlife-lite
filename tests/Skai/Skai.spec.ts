import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';

// npx playwright test tests/Skai/Skai.spec.ts --project=chromium
// Run these serially (config sets fullyParallel: true); 'default' keeps declaration
// order in one worker and, unlike 'serial', still runs the rest if one fails.
test.describe.configure({ mode: 'default' });

test.use({
    viewport: { width: 1920, height: 1080 },
    video: { mode: 'on', size: { width: 1920, height: 1080 } },
});

const JWT = readFileSync(join(homedir(), '.config/brainlife.io/.jwt'), 'utf8').trim();

const queries: Record<string, string> = {
    // 'grin2a-multiomics':
    //     "For the gene GRIN2A, show me where it's expressed in the mouse brain, what the protein does, which of its variants are pathogenic, and the recent literature on it",
    // 'clinvar-variant-to-structure':
    //     "Take this ClinVar pathogenic variant's gene, map where in the brain it's most expressed, tell me the name and definition of that structure, and link the disease literature",
    // 'scn1a-pore-variants':
    //     'Look up the protein for SCN1A, find variants that fall inside its pore-forming domain, and pull papers discussing those variants',
    // 'subthalamic-cross-species':
    //     'Give me everything on the subthalamic nucleus across species: the canonical anatomy term and its human/mouse equivalents, mouse connectivity and expression, human datasets and models, and any raw recordings or EM',
    // 'hippocampus-synonym-sweep':
    //     'Expand hippocampus to all its synonyms and substructures, then run a literature sweep on PubMed that catches every naming variant',
    // 'rsfmri-freesurfer-pipeline':
    //     'Find a resting-state fMRI dataset with at least 50 subjects, import it into a new project, and set up a FreeSurfer pipeline on it',
    'dandi-visualize':
      'Find an DANDI dataset with T1w images and visualize it',
    // 'ebrains-em-visualize':
    //     'This EBRAINS Knowledge Graph record references an EM dataset, find the actual volume and visualize it',
    // 'hippocampus-mouse-human-compare':
    //     'Assemble both mouse and human data for the hippocampal formation into one project so I can compare them',
    // 'rrid-cocitation-tools':
    //     'This methods section cites RRID:AB_2313581 and a software RRID — resolve both, find papers that co-cite them, and any matching EBRAINS tools',
};

// One test per query → Playwright writes a separate video per query under test-results/<title>/.
Object.entries(queries).forEach(([title, query]) =>
    test(`${title}`, async ({ page }) => {
        test.setTimeout(999_000);

        await page.addInitScript((jwt) => localStorage.setItem('jwt', jwt), JWT);

        await page.goto('/skai');
        await page.waitForTimeout(5000);

        const chatBox = page.getByPlaceholder('Type your message here...');
        await chatBox.click();

        await chatBox.pressSequentially(query, { delay: 75 });
        await expect(chatBox).toHaveValue(query);

        // Send: Enter (no shift) submits the form. Input clears on submit.
        await chatBox.press('Enter');
        await expect(chatBox).toHaveValue('');

        // Wait for the agent's reply. Replies stream over a real WebSocket to the SKAI
        // backend and render into AgentMarkdown's `.markdown` container (CSS-module hash
        // still contains "markdown"). Generous timeout — a live agent can take a while.
        const reply = page.locator('[class*="markdown"]').first();
        await expect(reply).toBeVisible({ timeout: 999_000 });

        // The chat auto-scrolls to the bottom as the reply streams in. Scroll back to the
        // start of the reply so the recording shows it from the top.
        await reply.evaluate((el) => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));

        // Let the scroll finish and settle on the recording before the test ends.
        await page.waitForTimeout(3000);
    })
);
