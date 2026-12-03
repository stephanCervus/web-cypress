// The order status page shows 15 orders per page (OrderController::status).
// It uses the same pagination component as the assortment, so the ids are
// the same: #pagination-desktop-prev, -next, -current, ...
// Note: the test user needs MORE than 15 placed orders, otherwise there is
// only one page and Laravel shows no pagination at all.
describe('Order status pagination', () => {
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
