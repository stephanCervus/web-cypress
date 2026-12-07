import products from '../../fixtures/products.json';

describe('Public assortment', () => {
    context('Setting OFF', () => {
        // Turn the setting OFF via the admin once, before all tests in this file
        before(() => {
            cy.setPublicAssortment(false);
        });

        // Put it back ON afterwards, so other specs find the default state
        after(() => {
            cy.setPublicAssortment(true);
        });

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
