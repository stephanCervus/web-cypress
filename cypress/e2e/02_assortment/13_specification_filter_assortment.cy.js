import products from '../../fixtures/products.json';
import allergens from '../../fixtures/allergens.json';

describe('Allergen filter', () => {
    const allergen = allergens.cowsMilk;

    beforeEach(() => {
        cy.resetAssortment();
        cy.setCompleteAssortment(true);
    })

    it('Filter "include" only shows products with the allergen', () => {
        cy.selectAllergenFilter(allergen, 'include');
        cy.get('#filter-apply').click();

        cy.get(`#product-${products.productWithCowsMilk.code}`).should('be.visible');
        cy.get(`#product-${products.productWithoutCowsMilk.code}`).should('not.exist');
    })

    it('Filter "exclude" only shows products without the allergen', () => {
        cy.selectAllergenFilter(allergen, 'exclude');
        cy.get('#filter-apply').click();

        cy.get(`#product-${products.productWithoutCowsMilk.code}`).should('be.visible');
        cy.get(`#product-${products.productWithCowsMilk.code}`).should('not.exist');
    })
})
