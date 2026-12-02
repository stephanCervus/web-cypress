import products from '../../fixtures/products.json';
import categories from '../../fixtures/categories.json';

describe('Categories grouped in assortment', () => {
    beforeEach(() => {
        cy.resetAssortment();
    })

    it('Group categories in the assortment', () => {
        // No id: there are multiple category headings, so the class stays here
        cy.get('.assortment__category-heading').should('not.exist');

        cy.setCompleteAssortment(true);
        cy.setGrouped(true);
        cy.get('.assortment__category-heading').should('exist');
        cy.contains(categories.boeren.name).should('be.visible');
        cy.contains(categories.boeren.subCategories.boerenkaas.name).should('be.visible');
        cy.get(`#product-${products.productSearchTest.code}`).should('be.visible');
    })
})
