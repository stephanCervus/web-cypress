import products from '../../fixtures/products.json';

const firstProduct = products.productWithPromotion;
// Must also be in the special offers block on /order
const secondProduct = products.webTypeW;

// ':visible' makes this pass both when the badge is removed from the page
// and when it is still in the HTML but hidden (e.g. display: none)
const badgeShouldBeHidden = () => {
    cy.get('[data-navbar-badge]:visible').should('not.exist');
};

const badgeShouldShow = (count) => {
    cy.get('[data-navbar-badge]')
        .should('be.visible')
        .invoke('text').invoke('trim')
        .should('eq', count);
};

describe('Navbar badge with the number of order lines', () => {
    beforeEach(() => {
        cy.clearOrderLines();
    });

    it('Badge counts the order lines and disappears when they are removed', () => {
        // Starting point: no order lines, so no badge
        badgeShouldBeHidden();

        cy.addSpecialOffer(firstProduct);
        badgeShouldShow('1');

        cy.addSpecialOffer(secondProduct);
        badgeShouldShow('2');

        cy.get(`#order-line-${firstProduct.code}-amount-decrease`).click();
        cy.get(`#order-line-${firstProduct.code}`).should('not.exist');
        badgeShouldShow('1');

        cy.get(`#order-line-${secondProduct.code}-amount-decrease`).click();
        cy.get(`#order-line-${secondProduct.code}`).should('not.exist');
        badgeShouldBeHidden();
    });
});
