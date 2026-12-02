import products from '../../fixtures/products.json';

const product = products.productWithPromotion;

describe('Add order line', () => {
    beforeEach(() => {
        cy.clearOrderLines();
    });

    it('Product from the special offers block is added to the order lines', () => {
        cy.get(`#special-offer-${product.code}-amount-increase`).click();
        cy.get(`#special-offer-${product.code}-amount-counter`).should('have.text', '1');

        cy.get(`#order-line-${product.code}`).should('be.visible');
    });
});
