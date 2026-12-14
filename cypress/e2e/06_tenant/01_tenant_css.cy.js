import tenant from '../../fixtures/tenant.json';

describe('Load tenant CSS', () => {
    it('Loads the CSS of the active tenant', () => {
        // The file name depends on how the app's JS/CSS is served:
        //   npm run dev   -> nton.css           (no hash)
        //   npm run build -> nton-M70qs-1c.css  (hash changes with every build)
        // The * may also be empty, so this glob matches both names
        cy.intercept('GET', `**/${tenant.name}*.css`).as('tenantCss');
        cy.visit('/');
        cy.wait('@tenantCss').its('response.statusCode').should('be.oneOf', [200, 304]);

        cy.get('.navbar').should('have.css', 'background-color', tenant.navbarColor);
    })
})
