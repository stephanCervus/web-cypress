import products from '../../fixtures/products.json';

const product = products.productWithPromotion;

describe('Place order without products', () => {
    beforeEach(() => {
        cy.clearOrderLines();
        cy.addSpecialOffer(product);
    })

    it('Ordering is not possible without products in the order lines', () => {
        cy.get(`#order-line-${product.code}-delete`).click();

        cy.get(`#order-line-${product.code}`).should('not.exist');
        cy.get(`#special-offer-${product.code}-amount-counter`).should('have.text', '0');

        cy.get('#place-order-button').should('not.be.visible');
        cy.get('#order-lines-empty').should('be.visible');
    })
})