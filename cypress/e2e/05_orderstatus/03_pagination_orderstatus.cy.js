// The order status page shows 15 orders per page (OrderController::status).
// It uses the same pagination component as the assortment, so the ids are
// the same: #pagination-desktop-prev, -next, -current, ...
// The test user needs MORE than 15 placed orders, otherwise there is only one
// page and Laravel shows no pagination at all. The before() makes sure of that.
import products from '../../fixtures/products.json';

const ORDERS_PER_PAGE = 15;

describe('Order status pagination', () => {
    // Make sure there are enough orders. Normally there already are (the other
    // specs place orders every run) and this only costs one page visit. On an
    // empty database it places the missing orders once.
    // The condition is in the SETUP, not in the tests: the tests below always
    // check the pagination, so they can never pass when it is broken.
    before(() => {
        cy.visitOrderStatus();
        cy.get('body').then(($body) => {
            // Pagination visible = already more than 15 orders, nothing to do
            if ($body.find('#pagination-desktop-current').length) return;

            const missing = ORDERS_PER_PAGE + 1 - $body.find('[data-orderstatus-toggle]').length;
            cy.log(`Placing ${missing} orders, so there is a second page`);

            // Clear once, then add + place in a loop. Placing an order empties
            // the order lines and ends on /order, so the next round can start
            // right away (faster than placeOrderWith, which logs in and clears every time).
            cy.clearOrderLines();
            Cypress._.times(missing, () => {
                cy.addSpecialOffer(products.productWithPromotion);
                cy.placeOrder();
            });
        });
    });

    it('Next button goes from page 1 to page 2', () => {
        cy.visitOrderStatus();
        cy.get('#pagination-desktop-current').should('have.text', '1');

        // You can't go back on page 1
        cy.get('#pagination-desktop-prev-disabled').should('exist');
        cy.get('#pagination-desktop-prev').should('not.exist');

        // Remember the first order on page 1, to check that page 2 shows other orders
        cy.get('[data-orderstatus-toggle]').first().invoke('attr', 'id').then((firstOrderOnPage1) => {
            cy.get('#pagination-desktop-next').click();

            cy.get('#pagination-desktop-current').should('have.text', '2');
            cy.location('search').should('include', 'page=2');
            cy.get(`#${firstOrderOnPage1}`).should('not.exist');
        });
    });

    it('Previous button goes from page 2 back to page 1', () => {
        // Open page 2 directly via the URL: clicking a page number is not
        // what this test is about
        cy.login();
        cy.visit('/order/status', { qs: { page: 2 } });
        cy.get('#pagination-desktop-current').should('have.text', '2');

        cy.get('#pagination-desktop-prev').click();

        cy.get('#pagination-desktop-current').should('have.text', '1');
        cy.location('search').should('include', 'page=1');
        cy.get('#pagination-desktop-prev-disabled').should('exist');
    });
});
