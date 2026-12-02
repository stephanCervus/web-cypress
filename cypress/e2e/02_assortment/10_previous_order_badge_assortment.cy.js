import products from '../../fixtures/products.json';

const ordered = products.productWithPromotion;
const notOrdered = products.productWithoutPromotion;

describe('Previously ordered badge', () => {
    before(() => {
        cy.placeOrderWith(ordered);
    });

    ['tile', 'card'].forEach((layout) => {
        describe(`layout: ${layout}`, () => {
            beforeEach(() => {
                cy.resetAssortment();
                cy.setCompleteAssortment(true);
                cy.get(`#layout-option-${layout}`).click();
            });

            it('Product from the previous order has the badge', () => {
                cy.get(`#product-${ordered.code}-previously-ordered-badge`)
                    .should('be.visible')
                    .and('contain', 'Eerder besteld');
            });

            it('Product that was not ordered has no badge', () => {
                cy.get(`#product-${notOrdered.code}`).should('be.visible');
                cy.get(`#product-${notOrdered.code}-previously-ordered-badge`).should('not.exist');
            });
        });
    });
});

