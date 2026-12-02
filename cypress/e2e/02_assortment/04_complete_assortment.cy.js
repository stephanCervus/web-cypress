import products from '../../fixtures/products.json';

describe('Complete assortment', () => {
    beforeEach(() => {
        cy.resetAssortment();
    })

    it('Toggle the complete assortment', () => {
        // resetAssortment has already turned the toggle OFF
        cy.get(`#product-${products.webTypeI.code}`).should('not.exist');

        cy.setCompleteAssortment(true);
        cy.get(`#product-${products.webTypeI.code}`).should('be.visible');
    })
})
