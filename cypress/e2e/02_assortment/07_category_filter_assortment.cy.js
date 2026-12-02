import products from '../../fixtures/products.json';
import categories from '../../fixtures/categories.json';

describe('Category Filter Assortment', () => {
    beforeEach(() => {
        cy.resetAssortment();
    })

    it('Filter on product within subcategory', () => {
        cy.setCompleteAssortment(true);
        cy.get(`#filter-category-${categories.categoryTwo.code}-toggle`).click();

        cy.get(`#filter-item-category-${categories.subCategoryTwo.code}`).check();
        cy.get('#filter-apply').click();
        cy.get(`#product-${products.productCategoryFilter.code}`).should('be.visible');
    })
})
