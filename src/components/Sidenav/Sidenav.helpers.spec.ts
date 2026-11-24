import { describe, expect, it } from 'vitest';
import { defaultSidenavNavContext, isSelected } from './Sidenav.helpers';
import { ISidenavNavLink, SIDENAV_SECTIONS } from './Sidenav.types';

const myProjectsItem: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'> = {
    matchPath: '/projects',
    matchScope: 'mine',
};

const publicProjectsItem: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'> = {
    matchPath: '/projects',
    matchScope: 'public',
};

const myResourcesItem: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'> = {
    matchPath: '/resources',
    matchScope: 'mine',
};

const publicResourcesItem: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'> = {
    matchPath: '/resources',
    matchScope: 'public',
};

const myAppsItem: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'> = {
    matchPath: '/apps',
    matchScope: 'mine',
};

const publicAppsItem: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'> = {
    matchPath: '/apps',
    matchScope: 'public',
};

const myDatatypesItem: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'> = {
    matchPath: '/datatypes',
    matchScope: 'mine',
};

const publicDatatypesItem: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'> = {
    matchPath: '/datatypes',
    matchScope: 'public',
};

const dashboardItem: Pick<ISidenavNavLink, 'matchPath' | 'matchScope'> = {
    matchPath: '/dashboard',
};

const publicPublicationsItem = SIDENAV_SECTIONS.flatMap((section) => section.items).find(
    (item) => item.name === 'Public Publications'
)!;
const myPublicationsItem = SIDENAV_SECTIONS.flatMap((section) => section.items).find(
    (item) => item.name === 'My Publications'
)!;

const listContext = defaultSidenavNavContext;

describe('isSelected', () => {
    describe('project detail page', () => {
        it('highlights my projects for members', () => {
            const navContext = {
                ...listContext,
                project: { isOnProjectDetailPage: true, isProjectMember: true },
            };

            expect(isSelected(myProjectsItem, '/projects/project-1', new URLSearchParams(), navContext)).toBe(true);
            expect(isSelected(publicProjectsItem, '/projects/project-1', new URLSearchParams(), navContext)).toBe(
                false
            );
            expect(isSelected(myDatatypesItem, '/projects/project-1', new URLSearchParams(), navContext)).toBe(false);
        });

        it('highlights public projects for non-members', () => {
            const navContext = {
                ...listContext,
                project: { isOnProjectDetailPage: true, isProjectMember: false },
            };

            expect(isSelected(publicProjectsItem, '/projects/project-1', new URLSearchParams(), navContext)).toBe(true);
            expect(isSelected(myProjectsItem, '/projects/project-1', new URLSearchParams(), navContext)).toBe(false);
        });

        it('ignores scope query param', () => {
            const navContext = {
                ...listContext,
                project: { isOnProjectDetailPage: true, isProjectMember: true },
            };

            expect(
                isSelected(myProjectsItem, '/projects/project-1', new URLSearchParams('scope=public'), navContext)
            ).toBe(true);
            expect(
                isSelected(publicProjectsItem, '/projects/project-1', new URLSearchParams('scope=public'), navContext)
            ).toBe(false);
        });

        it('does not highlight while project context is loading', () => {
            const navContext = {
                ...listContext,
                project: { isOnProjectDetailPage: true, isProjectMember: null },
            };

            expect(isSelected(myProjectsItem, '/projects/project-1', new URLSearchParams(), navContext)).toBe(false);
            expect(isSelected(publicProjectsItem, '/projects/project-1', new URLSearchParams(), navContext)).toBe(
                false
            );
        });
    });

    describe('resource detail page', () => {
        it('highlights public resources on a public resource detail page', () => {
            const navContext = {
                ...listContext,
                resource: { isOnResourceDetailPage: true, isResourceMember: false },
            };

            expect(isSelected(publicResourcesItem, '/resources/resource-1', new URLSearchParams(), navContext)).toBe(
                true
            );
            expect(isSelected(myResourcesItem, '/resources/resource-1', new URLSearchParams(), navContext)).toBe(false);
        });

        it('highlights my resources on a private resource detail page', () => {
            const navContext = {
                ...listContext,
                resource: { isOnResourceDetailPage: true, isResourceMember: true },
            };

            expect(isSelected(myResourcesItem, '/resources/resource-1', new URLSearchParams(), navContext)).toBe(true);
            expect(isSelected(publicResourcesItem, '/resources/resource-1', new URLSearchParams(), navContext)).toBe(
                false
            );
        });

        it('highlights my resources on a resource settings page', () => {
            const navContext = {
                ...listContext,
                resource: { isOnResourceDetailPage: true, isResourceMember: true },
            };

            expect(
                isSelected(myResourcesItem, '/resources/resource-1/settings', new URLSearchParams(), navContext)
            ).toBe(true);
            expect(
                isSelected(publicResourcesItem, '/resources/resource-1/settings', new URLSearchParams(), navContext)
            ).toBe(false);
        });

        it('ignores scope query param', () => {
            const navContext = {
                ...listContext,
                resource: { isOnResourceDetailPage: true, isResourceMember: true },
            };

            expect(
                isSelected(myResourcesItem, '/resources/resource-1', new URLSearchParams('scope=public'), navContext)
            ).toBe(true);
            expect(
                isSelected(
                    publicResourcesItem,
                    '/resources/resource-1',
                    new URLSearchParams('scope=public'),
                    navContext
                )
            ).toBe(false);
        });

        it('does not highlight while resource context is loading', () => {
            const navContext = {
                ...listContext,
                resource: { isOnResourceDetailPage: true, isResourceMember: null },
            };

            expect(isSelected(publicResourcesItem, '/resources/resource-1', new URLSearchParams(), navContext)).toBe(
                false
            );
            expect(isSelected(myResourcesItem, '/resources/resource-1', new URLSearchParams(), navContext)).toBe(false);
        });
    });

    describe('app detail page', () => {
        it('highlights public apps on a public app detail page', () => {
            const navContext = {
                ...listContext,
                app: { isOnAppDetailPage: true, isAppMember: false },
            };

            expect(isSelected(publicAppsItem, '/apps/app-1', new URLSearchParams(), navContext)).toBe(true);
            expect(isSelected(myAppsItem, '/apps/app-1', new URLSearchParams(), navContext)).toBe(false);
        });

        it('highlights my apps on an app the user administers', () => {
            const navContext = {
                ...listContext,
                app: { isOnAppDetailPage: true, isAppMember: true },
            };

            expect(isSelected(myAppsItem, '/apps/app-1', new URLSearchParams(), navContext)).toBe(true);
            expect(isSelected(publicAppsItem, '/apps/app-1', new URLSearchParams(), navContext)).toBe(false);
        });

        it('highlights my apps on an app settings page', () => {
            const navContext = {
                ...listContext,
                app: { isOnAppDetailPage: true, isAppMember: true },
            };

            expect(isSelected(myAppsItem, '/apps/app-1/settings', new URLSearchParams(), navContext)).toBe(true);
            expect(isSelected(publicAppsItem, '/apps/app-1/settings', new URLSearchParams(), navContext)).toBe(false);
        });

        it('ignores scope query param', () => {
            const navContext = {
                ...listContext,
                app: { isOnAppDetailPage: true, isAppMember: true },
            };

            expect(isSelected(myAppsItem, '/apps/app-1', new URLSearchParams('scope=public'), navContext)).toBe(true);
            expect(isSelected(publicAppsItem, '/apps/app-1', new URLSearchParams('scope=public'), navContext)).toBe(
                false
            );
        });

        it('does not highlight while app context is loading', () => {
            const navContext = {
                ...listContext,
                app: { isOnAppDetailPage: true, isAppMember: null },
            };

            expect(isSelected(publicAppsItem, '/apps/app-1', new URLSearchParams(), navContext)).toBe(false);
            expect(isSelected(myAppsItem, '/apps/app-1', new URLSearchParams(), navContext)).toBe(false);
        });
    });

    describe('datatype detail page', () => {
        it('highlights public datatypes on a public datatype detail page', () => {
            const navContext = {
                ...listContext,
                datatype: { isOnDatatypeDetailPage: true, isDatatypeMember: false },
            };

            expect(isSelected(publicDatatypesItem, '/datatypes/datatype-1', new URLSearchParams(), navContext)).toBe(
                true
            );
            expect(isSelected(myDatatypesItem, '/datatypes/datatype-1', new URLSearchParams(), navContext)).toBe(false);
        });

        it('highlights my datatypes when the user administers the datatype', () => {
            const navContext = {
                ...listContext,
                datatype: { isOnDatatypeDetailPage: true, isDatatypeMember: true },
            };

            expect(isSelected(myDatatypesItem, '/datatypes/datatype-1', new URLSearchParams(), navContext)).toBe(true);
            expect(isSelected(publicDatatypesItem, '/datatypes/datatype-1', new URLSearchParams(), navContext)).toBe(
                false
            );
        });

        it('highlights my datatypes on a datatype settings page', () => {
            const navContext = {
                ...listContext,
                datatype: { isOnDatatypeDetailPage: true, isDatatypeMember: true },
            };

            expect(
                isSelected(myDatatypesItem, '/datatypes/datatype-1/settings', new URLSearchParams(), navContext)
            ).toBe(true);
            expect(
                isSelected(publicDatatypesItem, '/datatypes/datatype-1/settings', new URLSearchParams(), navContext)
            ).toBe(false);
        });

        it('ignores scope query param', () => {
            const navContext = {
                ...listContext,
                datatype: { isOnDatatypeDetailPage: true, isDatatypeMember: true },
            };

            expect(
                isSelected(myDatatypesItem, '/datatypes/datatype-1', new URLSearchParams('scope=public'), navContext)
            ).toBe(true);
            expect(
                isSelected(
                    publicDatatypesItem,
                    '/datatypes/datatype-1',
                    new URLSearchParams('scope=public'),
                    navContext
                )
            ).toBe(false);
        });

        it('does not highlight while datatype context is loading', () => {
            const navContext = {
                ...listContext,
                datatype: { isOnDatatypeDetailPage: true, isDatatypeMember: null },
            };

            expect(isSelected(publicDatatypesItem, '/datatypes/datatype-1', new URLSearchParams(), navContext)).toBe(
                false
            );
            expect(isSelected(myDatatypesItem, '/datatypes/datatype-1', new URLSearchParams(), navContext)).toBe(false);
        });
    });

    describe('scoped list pages', () => {
        it('matches by pathname and scope query param', () => {
            expect(isSelected(myProjectsItem, '/projects', new URLSearchParams('scope=mine'), listContext)).toBe(true);
            expect(isSelected(publicProjectsItem, '/projects', new URLSearchParams('scope=public'), listContext)).toBe(
                true
            );
            expect(isSelected(myResourcesItem, '/resources', new URLSearchParams('scope=mine'), listContext)).toBe(
                true
            );
            expect(
                isSelected(publicResourcesItem, '/resources', new URLSearchParams('scope=public'), listContext)
            ).toBe(true);
            expect(isSelected(myAppsItem, '/apps', new URLSearchParams('scope=mine'), listContext)).toBe(true);
            expect(isSelected(publicAppsItem, '/apps', new URLSearchParams('scope=public'), listContext)).toBe(true);
            expect(isSelected(myDatatypesItem, '/datatypes', new URLSearchParams('scope=mine'), listContext)).toBe(
                true
            );
            expect(
                isSelected(publicDatatypesItem, '/datatypes', new URLSearchParams('scope=public'), listContext)
            ).toBe(true);
        });

        it('does not match when scope query param differs', () => {
            expect(isSelected(myProjectsItem, '/projects', new URLSearchParams('scope=public'), listContext)).toBe(
                false
            );
            expect(isSelected(publicResourcesItem, '/resources', new URLSearchParams('scope=mine'), listContext)).toBe(
                false
            );
            expect(isSelected(myAppsItem, '/apps', new URLSearchParams('scope=public'), listContext)).toBe(false);
        });

        it('does not match when pathname differs', () => {
            expect(
                isSelected(publicResourcesItem, '/datatypes', new URLSearchParams('scope=public'), listContext)
            ).toBe(false);
        });
    });

    describe('plain path items', () => {
        it('highlights my publications when the signed-in user is associated with the publication', () => {
            const navContext = {
                ...listContext,
                publication: { isOnPublicationDetailPage: true, isPublicationMine: true },
            };

            expect(
                isSelected(myPublicationsItem, '/publications/publication-1', new URLSearchParams(), navContext)
            ).toBe(true);
            expect(
                isSelected(
                    publicPublicationsItem,
                    '/publications/publication-1/edit',
                    new URLSearchParams(),
                    navContext
                )
            ).toBe(false);
        });

        it('highlights public publications when the signed-in user is not associated', () => {
            const navContext = {
                ...listContext,
                publication: { isOnPublicationDetailPage: true, isPublicationMine: false },
            };

            expect(
                isSelected(publicPublicationsItem, '/publications/publication-1', new URLSearchParams(), navContext)
            ).toBe(true);
            expect(
                isSelected(myPublicationsItem, '/publications/publication-1', new URLSearchParams(), navContext)
            ).toBe(false);
        });

        it('does not highlight a publication detail page while ownership is loading', () => {
            const navContext = {
                ...listContext,
                publication: { isOnPublicationDetailPage: true, isPublicationMine: null },
            };

            expect(
                isSelected(myPublicationsItem, '/publications/publication-1', new URLSearchParams(), navContext)
            ).toBe(false);
            expect(
                isSelected(publicPublicationsItem, '/publications/publication-1', new URLSearchParams(), navContext)
            ).toBe(false);
        });

        it('highlights the publications list by scope', () => {
            expect(
                isSelected(myPublicationsItem, '/publications', new URLSearchParams('scope=mine'), listContext)
            ).toBe(true);
            expect(
                isSelected(publicPublicationsItem, '/publications', new URLSearchParams('scope=mine'), listContext)
            ).toBe(false);
            expect(
                isSelected(publicPublicationsItem, '/publications', new URLSearchParams('scope=public'), listContext)
            ).toBe(true);
            expect(
                isSelected(myPublicationsItem, '/publications', new URLSearchParams('scope=public'), listContext)
            ).toBe(false);
        });

        it('matches by pathname when item has no scope', () => {
            expect(isSelected(dashboardItem, '/dashboard', new URLSearchParams(), listContext)).toBe(true);
            expect(isSelected(dashboardItem, '/resources', new URLSearchParams(), listContext)).toBe(false);
        });
    });
});

describe('SIDENAV_SECTIONS headers', () => {
    it('does not label the user section, since its "My ..." items already say so', () => {
        const userSection = SIDENAV_SECTIONS.find((section) =>
            section.items.some((item) => item.name === 'My Projects')
        );

        expect(userSection).toBeDefined();
        expect(userSection?.title).toBeUndefined();
    });
});
