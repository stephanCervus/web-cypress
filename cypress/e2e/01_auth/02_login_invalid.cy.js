describe('Login with invalid credentials', () => {
    it('Invalid combination: user stays on /login and sees an error', () => {
        cy.fixture('users').then(({ invalidUser }) => {
            cy.env(['userOne'], { log: false }).then(({ userOne }) => {
                cy.submitLoginForm(userOne.client, invalidUser.username, invalidUser.password);
            });
        });
        cy.shouldBeOnLoginPage();
        cy.get('#login-error')
            .should('be.visible')
            .and('contain', 'De opgegeven inloggegevens zijn onjuist.');

        cy.visit('/order');
        cy.shouldBeOnLoginPage();
    })
})