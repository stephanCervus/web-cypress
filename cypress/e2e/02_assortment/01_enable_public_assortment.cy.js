import products from '../../fixtures/products.json';

describe('Public assortment', () => {
    context('Setting ON', () => {
        // Turn the setting ON via the admin once, before all tests in this file
        before(() => {
            cy.setPublicAssortment(true);
        });

        context('Login page', () => {
            it('User can go from login to the assortment', () => {
                cy.visit('/');
                cy.contains('Assortiment').click();
                cy.url().should('include', '/assortment');
            });
        })
        context('Assortment page', () => {
            beforeEach(() => {
                cy.visit('/assortment');
            })

            it('Only products with web type I are shown', () => {
                cy.get(`#product-${products.webTypeI.code}`).should('be.visible');
            })

            it('Products with web type W are not shown', () => {
                cy.get(`#product-${products.webTypeW.code}`).should('not.exist');
            })

            it('Click to go to the product page', () => {
                cy.openProductPage(products.webTypeI);
            })

            it('Product detail page of web type W is not found', () => {
                cy.expectStatus(products.webTypeW.detailUrl, 404);

                cy.visit(products.webTypeW.detailUrl, { failOnStatusCode: false });
                cy.contains('Not Found').should('be.visible');
            })
        })
    })
});
