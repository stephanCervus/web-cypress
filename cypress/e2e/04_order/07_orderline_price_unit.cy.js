import products from '../../fixtures/products.json';

// The order line amount depends on the price_unit of the product
// (OrderLine::calculateTotalPrice in the Laravel app):
//   per kg    -> price × weight × amount
//   per piece -> price × amount
//   per box   -> price × amount (same as per piece, the weight does NOT count)
const perKg = products.productWithPromotion;
const perPiece = products.productPerPiece;
const perBox = products.productPerBox;

// Reads the amount of an order line, e.g. "€ 88,00"
// trim because of the whitespace in the Blade template
const orderLineTotal = (product) =>
    cy.get(`#order-line-${product.code}-total`).invoke('text').invoke('trim');

describe('Order line amount depends on price_unit', () => {
    beforeEach(() => {
        // Starting point for every test: empty order
        cy.clearOrderLines();
    });

    it('Per kg: the amount is price × weight', () => {
        cy.addProductFromAssortment(perKg);
        cy.visit('/order');

        orderLineTotal(perKg).should('eq', `€ ${perKg.expectedPrice}`);
    });

    it('Per kg: amount 2 doubles the total', () => {
        cy.addProductFromAssortment(perKg);
        cy.visit('/order');

        // After the click the app fetches /order/lines and REPLACES the whole
        // order lines block (outerHTML in app.js). Wait for that, otherwise
        // Cypress may still hold the old (removed) elements.
        cy.intercept('GET', '/order/lines').as('refreshOrderLines');
        cy.get(`#order-line-${perKg.code}-amount-increase`).click();
        cy.wait('@refreshOrderLines');

        cy.get(`#order-line-${perKg.code}-amount-counter`)
            .invoke('text').invoke('trim')
            .should('eq', '2');

        orderLineTotal(perKg).should('eq', `€ ${perKg.expectedPriceAmountTwo}`);
    });

    it('Per piece: the amount is just the price', () => {
        cy.addProductFromAssortment(perPiece);
        cy.visit('/order');

        orderLineTotal(perPiece).should('eq', `€ ${perPiece.expectedPrice}`);
    });

    it('Per box: the amount is just the price, not × weight', () => {
        cy.addProductFromAssortment(perBox);
        cy.visit('/order');

        orderLineTotal(perBox).should('eq', `€ ${perBox.expectedPrice}`);
    });
});
