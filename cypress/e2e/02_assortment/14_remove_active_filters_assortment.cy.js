import categories from '../../fixtures/categories.json';
import allergens from '../../fixtures/allergens.json';

const { boeren20, volvetKomijn } = categories;
const leids = boeren20.subCategories.leids;
const komijn = volvetKomijn.subCategories.komijn;
const cowsMilk = allergens.cowsMilk;

// Finds a chip (the <a>) in the active filters block by its text.
// The chips have no id, so we search by the text the user sees,
// but only inside #active-filters.
// Works for every fixture object with a name: subcategories and allergens.
const activeFilterChip = (filter) =>
    cy.get('#active-filters').contains('a', filter.name);

describe('Remove active filters', () => {
    beforeEach(() => {
        cy.resetAssortment();
        cy.setCompleteAssortment(true);

        // Starting point: no filters active, so the block does not exist yet
        cy.get('#active-filters').should('not.exist');

        cy.selectCategoryFilter(boeren20, leids);
        cy.selectCategoryFilter(volvetKomijn, komijn);
        cy.selectAllergenFilter(cowsMilk, 'include');
        cy.get('#filter-apply').click();

        cy.get('#active-filters-count').should('have.text', '3');
        activeFilterChip(leids).should('be.visible');
        activeFilterChip(komijn).should('be.visible');
        // A specification chip shows whether it is "with" or "without"
        activeFilterChip(cowsMilk)
            .should('be.visible')
            .and('have.class', 'active-filters__chip--include');
    })

    it('Removes one active filter at a time', () => {
        activeFilterChip(leids).click();

        // Only that chip is gone, the others stay
        cy.get('#active-filters').should('not.contain', leids.name);
        cy.get('#active-filters-count').should('have.text', '2');
        activeFilterChip(komijn).should('be.visible');
        activeFilterChip(cowsMilk).should('be.visible');

        // Removing the specification leaves the category filter alone
        activeFilterChip(cowsMilk).click();
        cy.get('#active-filters').should('not.contain', cowsMilk.name);
        cy.get('#active-filters-count').should('have.text', '1');
        activeFilterChip(komijn).should('be.visible');

        // Removing the last filter removes the whole block
        activeFilterChip(komijn).click();
        cy.get('#active-filters').should('not.exist');
    })

    it('Removes an excluded specification', () => {
        // Swap the "with" filter for a "without" filter
        cy.selectAllergenFilter(cowsMilk, 'exclude');
        cy.get('#filter-apply').click();

        activeFilterChip(cowsMilk).should('have.class', 'active-filters__chip--exclude');
        activeFilterChip(cowsMilk).click();
        cy.get('#active-filters').should('not.contain', cowsMilk.name);
        cy.get('#active-filters-count').should('have.text', '2');
    })

    it('Removes all active filters at once', () => {
        cy.get('#active-filters-clear').click();
        cy.get('#active-filters').should('not.exist');
    })
})
