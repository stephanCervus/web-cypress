import products from '../../fixtures/products.json';

describe('Search', () => {
    beforeEach(() => {
        cy.resetAssortment();
        cy.setCompleteAssortment(true);
    })

    it('Search returns the product', () => {
        cy.get('#search-desktop')
            .find('input[name="search"]')
            .type(`${products.productSearchTest.name}{enter}`);

        cy.location('search').should((search) => {
            expect(new URLSearchParams(search).get('search')).to.eq(products.productSearchTest.name);
        })

        cy.get(`#product-${products.productSearchTest.code}`).should('be.visible');
        cy.get(`#product-${products.webTypeI.code}`).should('not.exist');
    })

    it('Search that returns no products', () => {
        cy.get('#search-desktop')
            .find('input[name="search"]')
            .type('testProductDieNietBestaat{enter}');

        cy.location('search').should((search) => {
            expect(new URLSearchParams(search).get('search')).to.eq('testProductDieNietBestaat');
        })
        cy.get('#assortment-empty').should('be.visible');
        cy.get('.product-tile').should('not.exist');
    })
})
