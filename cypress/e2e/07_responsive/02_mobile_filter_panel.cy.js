import products from '../../fixtures/products.json';
import categories from '../../fixtures/categories.json';

const { boerenKomijn } = categories;

// On a small screen the filter panel is a sheet that slides up from the bottom
// after tapping "Filters". The toggles (complete assortment, grouped) and the
// search box are INSIDE that sheet on mobile.

const panelShouldBeClosed = () => {
    cy.get('#filter-toggle-mobile').should('have.attr', 'aria-expanded', 'false');
    cy.get('#filter-panel').should('not.be.visible');
};

const openPanel = () => {
    cy.get('#filter-toggle-mobile').click();
    cy.get('#filter-toggle-mobile').should('have.attr', 'aria-expanded', 'true');
    cy.get('#filter-panel').should('be.visible');
};

describe('Mobile filter panel', () => {
    beforeEach(() => {
        // Set up the starting point at DESKTOP size first: resetAssortment clicks
        // the toggles, and on mobile those are hidden in the closed panel.
        cy.viewport(1440, 900);
        cy.resetAssortment();
        cy.setCompleteAssortment(true);

        // Then switch to phone size and load the page again,
        // so it starts in its mobile state.
        cy.viewport('iphone-x');
        cy.visit('/assortment');
    });

    it('Starts closed with a visible Filters button', () => {
        cy.get('#filter-toggle-mobile').should('be.visible');
        panelShouldBeClosed();
    });

    it('Opens the panel and closes it with the close button', () => {
        openPanel();
        cy.get('#filter-panel').within(() => {
            cy.get('#complete-assortment-toggle').should('be.visible');
            cy.get('#grouped-toggle').should('be.visible');
            cy.get('#filter-apply').should('be.visible');
        });

        cy.get('#filter-panel-close').click();
        panelShouldBeClosed();
    });

    it('Closes the panel with the Escape key', () => {
        openPanel();
        cy.get('body').type('{esc}');
        panelShouldBeClosed();
    });

    it('Filters on a subcategory via the panel', () => {
        openPanel();
        cy.selectCategoryFilter(boerenKomijn, boerenKomijn.subCategories.komijn);
        cy.get('#filter-apply').click();

        cy.get(`#product-${products.productCategoryFilter.code}`).should('be.visible');
        panelShouldBeClosed();
    });

    it('Searches via the search box in the panel', () => {
        const product = products.productSearchTest;

        openPanel();
        // On desktop the search box sits above the products (#search-desktop).
        // On mobile it is inside the panel, so search within #filter-panel.
        cy.get('#filter-panel')
            .find('input[name="search"]')
            .should('be.visible')
            .type(`${product.name}{enter}`);

        cy.location('search').should((search) => {
            expect(new URLSearchParams(search).get('search')).to.eq(product.name);
        });
        cy.get(`#product-${product.code}`).should('be.visible');
        cy.get(`#product-${products.webTypeI.code}`).should('not.exist');
    });

    it('Hides the Filters button on desktop', () => {
        cy.viewport(1440, 900);
        cy.get('#filter-toggle-mobile').should('not.be.visible');
        cy.get('#filter-panel').should('be.visible');
    });
});
