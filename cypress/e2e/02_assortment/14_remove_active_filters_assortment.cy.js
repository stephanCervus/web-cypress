import categories from '../../fixtures/categories.json';

const { boeren20, volvetKomijn } = categories;
const leids = boeren20.subCategories.leids;
const komijn = volvetKomijn.subCategories.komijn;

// Finds a chip (the <a>) in the active filters block by its text.
// The chips have no id, so we search by the text the user sees,
// but only inside #active-filters.
const activeFilterChip = (subCategory) =>
    cy.get('#active-filters').contains('a', subCategory.name);

describe('Remove active filters', () => {
    beforeEach(() => {
        cy.resetAssortment();
        cy.setCompleteAssortment(true);

        // Starting point: no filters active, so the block does not exist yet
        cy.get('#active-filters').should('not.exist');

        cy.selectCategoryFilter(boeren20, leids);
        cy.selectCategoryFilter(volvetKomijn, komijn);
        cy.get('#filter-apply').click();

        activeFilterChip(leids).should('be.visible');
        activeFilterChip(komijn).should('be.visible');
    })

    it('Removes one active filter at a time', () => {
        activeFilterChip(leids).click();

        // Only that chip is gone, the other one stays
        cy.get('#active-filters').should('not.contain', leids.name);
        activeFilterChip(komijn).should('be.visible');

        // Removing the last filter removes the whole block
        activeFilterChip(komijn).click();
        cy.get('#active-filters').should('not.exist');
    })

    it('Removes all active filters at once', () => {
        cy.get('#active-filters-clear').click();
        cy.get('#active-filters').should('not.exist');
    })
})