import products from '../../fixtures/products.json';

describe('Public assortment', () => {
    context('Setting OFF', () => {
        it('Assortment navigation link is not available', () => {
            cy.visit('/login');
            cy.get('#customer_number-input').should('be.visible');
            cy.contains('a', 'Assortiment').should('not.exist');
        })
        it('Assortment link is not available', () => {
            cy.visit('/assortment');
            cy.shouldBeOnLoginPage();
        })
        it('Product page of web type I is not shown', () => {
            cy.visit(products.webTypeI.detailUrl);
            cy.shouldBeOnLoginPage();
        })
        it('Product page of web type W is not shown', () => {
            cy.visit(products.webTypeW.detailUrl);
            cy.shouldBeOnLoginPage();
        })
    })
})
