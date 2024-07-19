import projectsMembersApiResponse from '../fixtures/projectsMembersApiResponse';
import projectsMembersApiResponseDuplicate from '../fixtures/projectsMembersApiResponseDuplicate';
import projectsGuestsApiResponse from '../fixtures/projectsGuestsApiResponse';
import projectsGuestsApiResponseDuplicate from '../fixtures/projectsGuestsApiResponseDuplicate';
import projectsAdminsApiResponse from '../fixtures/projectsAdminsApiResponse';
import usersApiResponse from '../fixtures/usersApiResponse';
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
    // ARRANGE
    page.route(`*/**/api/warehouse/project?find=%7B%22members*`, async (route) => {
        await route.fulfill({
            json: projectsMembersApiResponse,
        });
    });
    page.route(`*/**/api/warehouse/project?find=%7B%22guests*`, async (route) => {
        await route.fulfill({
            json: projectsGuestsApiResponse,
        });
    });
    page.route(`*/**/api/warehouse/project?find=%7B%22admins*`, async (route) => {
        await route.fulfill({
            json: projectsAdminsApiResponse,
        });
    });
    page.route(`*/**/api/auth/profile/list?find=%7B%22sub*`, async (route) => {
        await route.fulfill({
            json: usersApiResponse,
        });
    });
});

test('should render', async ({ page }) => {
    await page.goto('/projects');
    await expect(page.getByText(/Brainlife Lite/)).toBeVisible();
});

test('should show the correct number of admin projects', async ({ page }) => {
    // ACT
    await page.goto('/projects');
    for (const skeleton of await page.locator('.chakra-skeleton').all()) {
        await skeleton.isHidden();
    }
    for (const project of projectsAdminsApiResponse.projects) {
        await page.getByRole('link', { name: project.name }).isVisible();
    }
    // ASSERT
    expect((await page.getByRole('link', { name: 'ADMIN PROJECT' }).all()).length).toEqual(
        projectsAdminsApiResponse.projects.length
    );
});

// THIS IS THE ONLY ONE THAT CONSISTENTLY PASSES IN WEBKIT...DO I NEED TO SET SOME KIND OF MANUAL TIMER???? HOW CAN I MAKE THE TEST WAIT UNTIL ALL ELEMENTS IN THE DOM LOAD?
test('should show the correct number of member projects', async ({ page }) => {
    // ACT
    await page.goto('/projects');
    for (const skeleton of await page.locator('.chakra-skeleton').all()) {
        await skeleton.isHidden();
    }
    for (const project of projectsMembersApiResponse.projects) {
        await page.getByRole('link', { name: project.name }).isVisible();
    }
    // ASSERT
    expect((await page.getByRole('link', { name: 'MEMBER PROJECT' }).all()).length).toEqual(
        projectsMembersApiResponse.projects.length
    );
});

test('should show the correct number of guest projects', async ({ page }) => {
    // ACT
    await page.goto('/projects');
    for (const skeleton of await page.locator('.chakra-skeleton').all()) {
        await skeleton.isHidden();
    }
    for (const project of projectsGuestsApiResponse.projects) {
        await page.getByRole('link', { name: project.name }).isVisible();
    }
    // ASSERT
    expect((await page.getByRole('link', { name: 'GUEST PROJECT' }).all()).length).toEqual(
        projectsGuestsApiResponse.projects.length
    );
});

test('should not show a duplicate if the user is both a member and a guest of a project', async ({ page }) => {
    // ARRANGE
    page.route(`*/**/api/warehouse/project?find=%7B%22guests*`, async (route) => {
        await route.fulfill({
            json: projectsGuestsApiResponseDuplicate,
        });
    });

    // ACT
    await page.goto('/projects');
    for (const skeleton of await page.locator('.chakra-skeleton').all()) {
        await skeleton.isHidden();
    }
    for (const project of projectsAdminsApiResponse.projects) {
        await page.getByRole('link', { name: project.name }).isVisible();
    }
    for (const project of projectsMembersApiResponse.projects) {
        await page.getByRole('link', { name: project.name }).isVisible();
    }

    // ASSERT
    expect((await page.getByRole('link', { name: 'MEMBER PROJECT' }).all()).length).toEqual(
        projectsMembersApiResponse.projects.length
    );
    expect((await page.getByRole('link', { name: 'GUEST PROJECT' }).all()).length).toEqual(0);
});

test('should not show a duplicate if the user is both an admin and a member of a project', async ({ page }) => {
    // ARRANGE
    page.route(`*/**/api/warehouse/project?find=%7B%22members*`, async (route) => {
        await route.fulfill({
            json: projectsMembersApiResponseDuplicate,
        });
    });

    // ACT
    await page.goto('/projects');
    for (const skeleton of await page.locator('.chakra-skeleton').all()) {
        await skeleton.isHidden();
    }
    for (const project of projectsAdminsApiResponse.projects) {
        await page.getByRole('link', { name: project.name }).isVisible();
    }
    for (const project of projectsGuestsApiResponse.projects) {
        await page.getByRole('link', { name: project.name }).isVisible();
    }

    // ASSERT
    expect((await page.getByRole('link', { name: 'MEMBER PROJECT' }).all()).length).toEqual(1);
    expect((await page.getByRole('link', { name: 'ADMIN PROJECT' }).all()).length).toEqual(
        projectsAdminsApiResponse.projects.length
    );
});
