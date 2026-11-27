describe('Inloggen met foutieve inloggegevens', () => {
    it('Foutieve combinatie: gebruiker blijft op /login en ziet een foutmelding', () => {
        cy.fixture('gebruikers').then(({ ongeldigGebruiker }) => {
            cy.env(['gebruikerEen'], { log: false }).then(({ gebruikerEen }) => {
                cy.vulLoginIn(gebruikerEen.client, ongeldigGebruiker.username, ongeldigGebruiker.password);
            });
        });
        cy.opLoginPagina();
        cy.get('#login-error')
            .should('be.visible')
            .and('contain', 'De opgegeven inloggegevens zijn onjuist.');

        cy.visit('/order');
        cy.opLoginPagina();
    })

    it('Leeg formulier: foutmelding wanneer login formulier niet is ingevuld', () => {
        cy.visit('/login');
        cy.get('#customer_number-input').should('have.value', '');
        cy.get('#login-button').click();

        cy.opLoginPagina();
        cy.get('#customer-number-error')
            .should('be.visible')
            .and('contain', 'Het veld klantnummer is verplicht.');
    })
})