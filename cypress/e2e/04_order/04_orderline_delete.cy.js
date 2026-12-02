import products from '../../fixtures/products.json';

const product = products.productWithPromotion;

describe('Delete order line', () => {
    beforeEach(() => {
        cy.clearOrderLines();
        cy.addSpecialOffer(product);
    });

    it('Clicking the delete button removes the product from the order lines', () => {
        cy.get(`#order-line-${product.code}-delete`).click();

        cy.get(`#order-line-${product.code}`).should('not.exist');
        cy.get(`#special-offer-${product.code}-amount-counter`).should('have.text', '0');
    });

    it('Clicking the decrease button removes the product from the order lines', () => {
        cy.get(`#order-line-${product.code}-amount-counter`)
            .invoke('text').invoke('trim')
            .should('eq', '1');
        cy.get(`#order-line-${product.code}-amount-decrease`).click();

        cy.get(`#order-line-${product.code}`).should('not.exist');
        cy.get(`#special-offer-${product.code}-amount-counter`).should('have.text', '0');
    })
});
