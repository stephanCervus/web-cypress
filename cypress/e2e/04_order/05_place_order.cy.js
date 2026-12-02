import products from '../../fixtures/products.json';

const product = products.productWithPromotion;

describe('Place order', () => {
    beforeEach(() => {
        cy.clearOrderLines();
        cy.addSpecialOffer(product);
    })

    it('Place an order and visit the order status page', () => {
        cy.get('#order-details-panel-badge')
            .invoke('text')
            .then((text) => text.replace(/\D/g, ''))
            .as('orderNr');

        cy.intercept('POST', '/order/place').as('placeOrder');
        cy.get('#place-order-button').click();

        cy.wait('@placeOrder').then(({ response }) => {
            expect(response.statusCode).to.eq(302);
        });
        cy.location('pathname').should('eq', '/order');

        cy.visit('/order/status');

        cy.get('@orderNr').then((orderNr) => {
            cy.get(`#order-${orderNr}-toggle`).click();
            cy.get(`#order-${orderNr}-line-${product.code}`).should('be.visible');
        });
    })
})