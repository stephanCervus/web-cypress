import products from '../../fixtures/products.json';
const product = products.webTypeW;

describe('Checks the promotion price', () => {
    describe('User 1', () => {
        beforeEach(() => {
            cy.resetAssortment();
        });
        it('User 1 sees the promotion price in the assortment', () => {
            cy.get(`#product-${product.code}-price`)
                .should('be.visible')
                .and('contain', product.promotionPrice);
        });
    });
    describe('User 2', () => {
        beforeEach(() => {
            cy.login('userTwo');
            cy.visit('/assortment');
            cy.setGrouped(false);
        });
        it('User 2 sees the normal price in the assortment', () => {
            cy.get(`#product-${product.code}-price`).should('contain', product.normalPrice);
            cy.get(`#product-${product.code}-original-price`).should('not.exist');
        })
    })

});