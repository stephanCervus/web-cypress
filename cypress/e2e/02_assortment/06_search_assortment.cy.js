import products from '../../fixtures/products.json';

describe('Zoek functionaliteit', () => {
    beforeEach(() => {
        cy.schoonAssortiment();
        cy.compleetAssortiment(true);
    })

    it('Zoek functionaliteit geeft product terug', () => {
        cy.get('#search-desktop')
            .find('input[name="search"]')
            .type(`${products.productSearchTest.name}{enter}`);

        cy.location('search').should((search) => {
            expect(new URLSearchParams(search).get('search')).to.eq(products.productSearchTest.name);
        })

        cy.get(`#product-${products.productSearchTest.code}`).should('be.visible');
        cy.get(`#product-${products.webTypeI.code}`).should('not.exist');
    })

    it('Zoek resultaat die geen producten terug geeft', () => {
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
