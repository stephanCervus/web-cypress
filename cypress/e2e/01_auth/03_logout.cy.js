// Logging out kills the server session. The next cy.login() (in any spec) then
// sees that the cached session is no longer valid and logs in again for real.
describe("Logout", () => {
    beforeEach("Log in", () => {
        cy.login();
        cy.visit('/');
    });

    it('User clicks the logout button', () => {
        cy.get('#navbar-user-toggle').click();
        cy.get('#logout-button').click();
        cy.shouldBeOnLoginPage();

        // Really logged out: a page that needs a login sends you back
        cy.visit('/order');
        cy.shouldBeOnLoginPage();
    })
});
