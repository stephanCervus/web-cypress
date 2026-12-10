import products from '../../fixtures/products.json';

// Every new order starts with the status "Ontvangen". The order status page
// shows it as a pill in the order row (visible without opening the order):
//   <span class="orderstatus-pill orderstatus-pill--received" id="order-5032-status">
describe('Order status: a new order gets the label "Ontvangen"', () => {
    // A plain variable, not an alias: aliases are cleared between tests
    let orderNr;

    // Place a fresh order, so we know the label belongs to THIS order and not
    // to an older one that happens to have the same status
    before(() => {
        // placeOrderWith clears the order lines first, adds this one product
        // and yields the order number
        cy.placeOrderWith(products.productWithPromotion).then((nr) => {
            orderNr = nr;
        });
    });

    it('Shows the label "Ontvangen" on the order that was just placed', () => {
        cy.visitOrderStatus();

        cy.get(`#order-${orderNr}-status`)
            .should('be.visible')
            // The class says WHICH status it is, independent of the language
            .and('have.class', 'orderstatus-pill--received')
            // contain, not eq: the text has spaces around it (" Ontvangen ")
            .and('contain', 'Ontvangen');
    });
});
