import categories from '../../fixtures/categories.json';

const boeren = categories.boeren;
const boerenGroup = `#filter-category-${boeren.code}`;
const allergenGroup = '#filter-type-allergen';

// Checks one "show more / show less" button of the filter panel.
// button: selector of the button
// items:  selector of ALL items in the list (also the hidden ones)
//
// We check the LAST item of the list: that one is always in the collapsed part,
// whatever the data is, so we do not need to know a specific item.
//
// The label texts are read from data-label-show / data-label-hide, so the test
// does not break when the number in "Toon alle 32 categorieën" changes.
const checkShowMoreToggle = (button, items) => {
    cy.get(button).then(($button) => {
        const labelShow = $button.attr('data-label-show');
        const labelHide = $button.attr('data-label-hide');

        // Collapsed: the last item is hidden
        cy.get(button).should('have.attr', 'aria-expanded', 'false');
        cy.get(button).find('[data-filter-show-more-label]').should('contain.text', labelShow);
        cy.get(items).last().should('not.be.visible');

        // Expanded: the last item is shown and the label changes.
        // Scroll to the item first like a user would, in case the long
        // list does not fit on the screen.
        cy.get(button).click();
        cy.get(button).should('have.attr', 'aria-expanded', 'true');
        cy.get(button).find('[data-filter-show-more-label]').should('contain.text', labelHide);
        cy.get(items).last().scrollIntoView().should('be.visible');

        // Collapsed again: back to the starting point
        cy.get(button).click();
        cy.get(button).should('have.attr', 'aria-expanded', 'false');
        cy.get(button).find('[data-filter-show-more-label]').should('contain.text', labelShow);
        cy.get(items).last().should('not.be.visible');
    });
};

// Opens a filter group, but only when it is still closed
// (clicking the toggle of an open group would close it).
const openFilterGroup = (group) => {
    cy.get(group).then(($group) => {
        if (!$group.hasClass('filter-group--open')) {
            cy.get(`${group}-toggle`).click();
        }
    });
    cy.get(group).should('have.class', 'filter-group--open');
};

describe('Show more / show less buttons in the filter panel', () => {
    beforeEach(() => {
        cy.resetAssortment();
        // Without the complete assortment there are too few filters for the
        // "show more" buttons to do anything
        cy.setCompleteAssortment(true);
    })

    it('Expands and collapses the categories', () => {
        // Every category has a toggle button, so the last toggle
        // belongs to the last category
        checkShowMoreToggle(
            '#filter-group-category-show-more',
            '[id^="filter-category-"][id$="-toggle"]'
        );
    })

    it('Expands and collapses the allergens', () => {
        openFilterGroup(allergenGroup);
        checkShowMoreToggle(
            `${allergenGroup} .filter-show-more`,
            // Not [id^="filter-choice-"]: the hidden include/exclude inputs
            // inside each allergen (filter-choice-ZS-exclude) also match that
            `${allergenGroup} .filter-choice`
        );
    })

    it('Expands and collapses the subcategories of a category', () => {
        // How many categories fit depends on the screen height, so the
        // category may be hidden behind the categories "show more" button
        cy.get(boerenGroup).then(($group) => {
            if (!$group.is(':visible')) {
                cy.get('#filter-group-category-show-more').click();
            }
        });
        openFilterGroup(boerenGroup);

        // The real checkboxes are always invisible, so use the styled boxes next to them
        checkShowMoreToggle(
            `${boerenGroup}-show-more`,
            `${boerenGroup} .filter-item__box`
        );
    })
})
