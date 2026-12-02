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

    it('Empty form: error when the login form is not filled in', () => {
        cy.visit('/login');
        cy.get('#customer_number-input').should('have.value', '');
        cy.get('#login-button').click();

        cy.shouldBeOnLoginPage();
        cy.get('#customer-number-error')
            .should('be.visible')
            .and('contain', 'Het veld klantnummer is verplicht.');
    })
})