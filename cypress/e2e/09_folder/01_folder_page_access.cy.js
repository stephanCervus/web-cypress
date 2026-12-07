// Checks who can reach the folder page, depending on the admin setting "show_folder".
// The page itself is recognised by its H1 (.folder__title).

const shouldBeOnFolderPage = () => {
    cy.location('pathname').should('eq', '/folder');
    cy.get('.folder__title').should('be.visible').and('contain', 'Folder');
};

describe('Folder page access', () => {
    context('Setting ON', () => {
        before(() => {
            cy.setShowFolder(true);
        });

        it('Logged in user can open the folder page', () => {
            cy.login();
            cy.visit('/folder');
            shouldBeOnFolderPage();
        });

        it('Guest is sent to the login page', () => {
            cy.visit('/folder');
            cy.shouldBeOnLoginPage();
        });
    });

    context('Setting OFF', () => {
        before(() => {
            cy.setShowFolder(false);
        });

        // Put it back ON afterwards, so other specs find the default state
        after(() => {
            cy.setShowFolder(true);
        });

        it('Logged in user can not open the folder page', () => {
            cy.login();
            // failOnStatusCode: false -> the app may answer with a 404/403,
            // that is fine here, we only check that the folder is NOT shown
            cy.visit('/folder', { failOnStatusCode: false });
            cy.get('.folder__title').should('not.exist');
        });

        it('Guest is sent to the login page', () => {
            cy.visit('/folder');
            cy.shouldBeOnLoginPage();
        });
    });
});
