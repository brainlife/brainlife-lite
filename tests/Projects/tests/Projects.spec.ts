import projectsMembersApiResponse from '../fixtures/projectsMembersApiResponse';
import projectsMembersApiResponseDuplicate from '../fixtures/projectsMembersApiResponseDuplicate';
import projectsGuestsApiResponse from '../fixtures/projectsGuestsApiResponse';
import projectsGuestsApiResponseDuplicate from '../fixtures/projectsGuestsApiResponseDuplicate';
import projectsAdminsApiResponse from '../fixtures/projectsAdminsApiResponse';
import usersApiResponse from '../fixtures/usersApiResponse';
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
    // ARRANGE
    await page.route(`*/**/api/warehouse/project?find=%7B%22members*`, async (route) => {
        await route.fulfill({
            json: projectsMembersApiResponse,
        });
    });
    await page.route(`*/**/api/warehouse/project?find=%7B%22guests*`, async (route) => {
        await route.fulfill({
            json: projectsGuestsApiResponse,
        });
    });
    await page.route(`*/**/api/warehouse/project?find=%7B%22admins*`, async (route) => {
        await route.fulfill({
            json: projectsAdminsApiResponse,
        });
    });
    await page.route(`*/**/api/auth/profile/list?find=%7B%22sub*`, async (route) => {
        await route.fulfill({
            json: usersApiResponse,
        });
    });
});

test('should render', async ({ page }) => {
    await page.goto('/projects?scope=mine');
    await expect(page.getByText(/Brainlife Lite/)).toBeVisible();
});

test('should show the correct number of admin projects', async ({ page }) => {
    // ACT
    await page.goto('/projects?scope=mine');
    await expect(page.locator('.chakra-skeleton')).toHaveCount(0);
    for (const project of projectsAdminsApiResponse.projects) {
        await page.getByRole('link', { name: project.name }).isVisible();
    }
    // ASSERT
    await expect(page.getByRole('link', { name: 'ADMIN PROJECT' })).toHaveCount(
        projectsAdminsApiResponse.projects.length
    );
});

test('should show the correct number of member projects', async ({ page }) => {
    // ACT
    await page.goto('/projects?scope=mine');
    await expect(page.locator('.chakra-skeleton')).toHaveCount(0);
    for (const project of projectsMembersApiResponse.projects) {
        await page.getByRole('link', { name: project.name }).isVisible();
    }
    // ASSERT
    await expect(page.getByRole('link', { name: 'MEMBER PROJECT' })).toHaveCount(
        projectsMembersApiResponse.projects.length
    );
});

test('should show the correct number of guest projects', async ({ page }) => {
    // ACT
    await page.goto('/projects?scope=mine');
    await expect(page.locator('.chakra-skeleton')).toHaveCount(0);
    for (const project of projectsGuestsApiResponse.projects) {
        await page.getByRole('link', { name: project.name }).isVisible();
    }
    // ASSERT
    await expect(page.getByRole('link', { name: 'GUEST PROJECT' })).toHaveCount(
        projectsGuestsApiResponse.projects.length
    );
});

test('should not show a duplicate if the user is both a member and a guest of a project', async ({ page }) => {
    // ARRANGE
    await page.route(`*/**/api/warehouse/project?find=%7B%22guests*`, async (route) => {
        await route.fulfill({
            json: projectsGuestsApiResponseDuplicate,
        });
    });

    // ACT
    await page.goto('/projects?scope=mine');
    await expect(page.locator('.chakra-skeleton')).toHaveCount(0);
    for (const project of projectsAdminsApiResponse.projects) {
        await page.getByRole('link', { name: project.name }).isVisible();
    }
    for (const project of projectsMembersApiResponse.projects) {
        await page.getByRole('link', { name: project.name }).isVisible();
    }

    // ASSERT
    await expect(page.getByRole('link', { name: 'MEMBER PROJECT' })).toHaveCount(
        projectsMembersApiResponse.projects.length
    );
    await expect(page.getByRole('link', { name: 'GUEST PROJECT' })).toHaveCount(0);
});

test('should not show a duplicate if the user is both an admin and a member of a project', async ({ page }) => {
    // ARRANGE
    await page.route(`*/**/api/warehouse/project?find=%7B%22members*`, async (route) => {
        await route.fulfill({
            json: projectsMembersApiResponseDuplicate,
        });
    });

    // ACT
    await page.goto('/projects?scope=mine');
    await expect(page.locator('.chakra-skeleton')).toHaveCount(0);
    for (const project of projectsAdminsApiResponse.projects) {
        await page.getByRole('link', { name: project.name }).isVisible();
    }
    for (const project of projectsGuestsApiResponse.projects) {
        await page.getByRole('link', { name: project.name }).isVisible();
    }

    // ASSERT
    await expect(page.getByRole('link', { name: 'MEMBER PROJECT' })).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'ADMIN PROJECT' })).toHaveCount(
        projectsAdminsApiResponse.projects.length
    );
});
