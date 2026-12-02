import products from '../../fixtures/products.json';

const product = products.productWithPromotion;

describe('Change order line amount', () => {
    beforeEach(() => {
        // Starting point for every test: the product is in the order exactly once
        cy.clearOrderLines();
        cy.addSpecialOffer(product);
    });

    it('Plus button in the order line increases the amount, also in the special offers block', () => {
        cy.get(`#order-line-${product.code}-amount-increase`).click();

        // trim because of the whitespace in the Blade template
        cy.get(`#order-line-${product.code}-amount-counter`)
            .invoke('text').invoke('trim')
            .should('eq', '2');

        cy.get(`#special-offer-${product.code}-amount-counter`).should('have.text', '2');
    });
});
