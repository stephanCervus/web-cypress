describe("Login/logout", () => {
    context('User is not logged in', () => {
        it('Logged-out user visiting /order is redirected to /login', () => {
            cy.visit('/order');
            cy.shouldBeOnLoginPage();
        })
    })
    context('User is logged in', () => {
        beforeEach("Log in", () => {
            cy.login();
            cy.visit('/');
        });
        it('Logged-in user visiting /login is redirected to /assortment', () => {
            cy.visit('/login');
            cy.location('pathname').should('eq', '/assortment');
            cy.contains('Filters').should('be.visible');
        })
        it('User clicks the logout button', () => {
            cy.get('#navbar-user-toggle').click();
            cy.get('#logout-button').click();
            cy.shouldBeOnLoginPage();

            cy.visit('/order');
            cy.shouldBeOnLoginPage();
        })
    })
});
