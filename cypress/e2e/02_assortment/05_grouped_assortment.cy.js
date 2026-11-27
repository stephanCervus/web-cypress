import products from '../../fixtures/products.json';
import categories from '../../fixtures/categories.json';

describe('Categorieën gegroepeerd in assortiment', () => {
    beforeEach(() => {
        cy.schoonAssortiment();
    })

    it('Groepering categorie in het assortiment', () => {
        // Geen id: er zijn meerdere categoriekoppen, dus hier blijft de class
        cy.get('.assortment__category-heading').should('not.exist');

        cy.compleetAssortiment(true);
        cy.gegroepeerd(true);
        cy.get('.assortment__category-heading').should('exist');
        cy.contains(categories.categoryOne.name).should('be.visible');
        cy.contains(categories.subCategoryOne.name).should('be.visible');
        cy.get(`#product-${products.productSearchTest.code}`).should('be.visible');
    })
})
