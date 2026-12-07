import products from '../../fixtures/products.json';
import categories from '../../fixtures/categories.json';

const { boerenKomijn } = categories;

describe('Category Filter Assortment', () => {
    beforeEach(() => {
        cy.resetAssortment();
    })

    it('Filter on product within subcategory', () => {
        cy.setCompleteAssortment(true);

        cy.selectCategoryFilter(boerenKomijn, boerenKomijn.subCategories.komijn);
        cy.get('#filter-apply').click();
        cy.get(`#product-${products.productCategoryFilter.code}`).should('be.visible');
    })
})
