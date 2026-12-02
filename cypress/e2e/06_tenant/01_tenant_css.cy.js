import tenant from '../../fixtures/tenant.json';

describe('Load tenant CSS', () => {
    it('Loads the CSS of the active tenant', () => {
        cy.intercept('GET', `**/tenants/${tenant.name}/css/${tenant.name}.css*`).as('tenantCss');
        cy.visit('/');
        cy.wait('@tenantCss').its('response.statusCode').should('be.oneOf', [200, 304]);

        cy.get('.navbar').should('have.css', 'background-color', tenant.navbarColor);
    })
})
