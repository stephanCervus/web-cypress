import products from '../../fixtures/products.json';

describe('Compleet assortiment', () => {
    beforeEach(() => {
        cy.schoonAssortiment();
    })

    it('Toggle tussen compleet assortiment', () => {
        // schoonAssortiment heeft de toggle al op UIT gezet
        cy.get(`#product-${products.webTypeI.code}`).should('not.exist');

        cy.compleetAssortiment(true);
        cy.get(`#product-${products.webTypeI.code}`).should('be.visible');
    })
})
