import products from '../../fixtures/products.json';
import categories from '../../fixtures/categories.json';

describe('Category Filter Assortment', () => {
    beforeEach(() => {
        cy.schoonAssortiment();
    })

    it('Filteren op product binnen subcategory', () => {
        cy.compleetAssortiment(true);
        // TODO: vervangen door #filter-category-<code>-toggle zodra de code van categoryTwo in de fixture staat
        cy.contains('.filter-group__header', categories.categoryTwo.name).click();

        cy.get(`#filter-item-category-${categories.subCategoryTwo.code}`).check();
        cy.get('#filter-apply').click();
        cy.get(`#product-${products.productCategoryFilter.code}`).should('be.visible');
    })
})
