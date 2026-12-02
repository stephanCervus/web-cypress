import products from '../../fixtures/products.json';
// Covers two situations: a user who can view the complete assortment
// and a user who may only view their own assortment.

describe('Opens product page', () => {
    context('User 1', () => {
        beforeEach(() => {
            cy.resetAssortment();
        })
        context('Own assortment', () => {
            it('Opens own assortment', () => {
                cy.get(`#product-${products.webTypeW.code}`).should('be.visible');
                cy.get(`#product-${products.webTypeI.code}`).should('not.exist');
            })
            it('Opens product page of web type W', () => {
                cy.openProductPage(products.webTypeW);
            })
            it('Cannot open product page of web type I', () => {
                cy.expectStatus(products.webTypeI.detailUrl, 404);
            })
        })
        context('Complete assortment', () => {
            it('Opens the complete assortment and opens a product page', () => {
                cy.setCompleteAssortment(true);
                cy.get(`#product-${products.webTypeI.code}`).should('be.visible');
                cy.openProductPage(products.webTypeI);
            })
        })
    })
    context('User 2', () => {
        beforeEach(() => {
            cy.login('userTwo');
            cy.visit('/assortment');
        })
        it('Complete assortment toggle is not visible', () => {
            // First check that the other toggle IS there, so 'not.exist' means something
            cy.get('#grouped-toggle').should('exist');
            cy.get('#complete-assortment-toggle').should('not.exist');
        })
        it('Opens product page of web type W', () => {
            cy.openProductPage(products.webTypeW);
        })
        it('Cannot visit product page of web type I', () => {
            cy.expectStatus(products.webTypeI.detailUrl, 404);
        })
    })
})
