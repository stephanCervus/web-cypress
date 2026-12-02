import products from '../../fixtures/products.json';
import allergens from '../../fixtures/allergens.json';

describe('Allergen filter', () => {
    const allergen = allergens.cowsMilk;

    // Opens the "Allergenen" group and clicks the include or exclude button of this allergen.
    // direction: 'include' (✓ with) or 'exclude' (⦸ without)
    const chooseAllergen = (direction) => {
        cy.get('#filter-type-allergen-toggle').click();
        cy.get(`#filter-choice-${allergen.code}`)
            .find(`.filter-choice__button--${direction}`)
            .should('be.visible')
            .click();
    };

    beforeEach(() => {
        cy.resetAssortment();
        cy.setCompleteAssortment(true);
    })

    it('Filter "include" only shows products with the allergen', () => {
        chooseAllergen('include');
        cy.get('#filter-apply').click();

        cy.get(`#product-${products.productWithCowsMilk.code}`).should('be.visible');
        cy.get(`#product-${products.productWithoutCowsMilk.code}`).should('not.exist');
    })

    it('Filter "exclude" only shows products without the allergen', () => {
        chooseAllergen('exclude');
        cy.get('#filter-apply').click();

        cy.get(`#product-${products.productWithoutCowsMilk.code}`).should('be.visible');
        cy.get(`#product-${products.productWithCowsMilk.code}`).should('not.exist');
    })
})
