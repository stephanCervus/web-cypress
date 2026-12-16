import products from '../../fixtures/products.json';

const product = products.productWithPromotion;

describe('Place order', () => {
    beforeEach(() => {
        cy.clearOrderLines();
        cy.addSpecialOffer(product);
    })

    it('Place an order and visit the order status page', () => {
        // placeOrder checks the POST and waits for the confirmation message
        cy.placeOrder().then((orderNr) => {
            cy.visit('/order/status');
            cy.get(`#order-${orderNr}-toggle`).click();
            cy.get(`#order-${orderNr}-line-${product.code}`).should('be.visible');
        });
    })
})
