import products from '../../fixtures/products.json';
import categories from '../../fixtures/categories.json';
import viewports from '../../fixtures/viewports.json';

const { boerenKomijn } = categories;

// Below 1100px (see 03_breakpoint) the filter panel is hidden behind a
// "Filters" button. On a phone it slides up from the bottom (a sheet), on a
// tablet it slides in from the left (a drawer). It looks different, but it
// behaves the same, so the same tests run for both sizes.
// The toggles (complete assortment, grouped) and the search box are INSIDE
// the panel at these sizes.
const sizes = ['mobile', 'tablet'];
const { desktop } = viewports;

const panelShouldBeClosed = () => {
    cy.get('#filter-toggle-mobile').should('have.attr', 'aria-expanded', 'false');
    cy.get('#filter-panel').should('not.be.visible');
};

const openPanel = () => {
    cy.get('#filter-toggle-mobile').click();
    cy.get('#filter-toggle-mobile').should('have.attr', 'aria-expanded', 'true');
    cy.get('#filter-panel').should('be.visible');
};

sizes.forEach((name) => {
    const { viewportWidth, viewportHeight } = viewports[name];

    describe(`Filter panel behind the Filters button (${name})`, () => {
        beforeEach(() => {
            // Set up the starting point at DESKTOP size first: resetAssortment clicks
            // the toggles, and on mobile/tablet those are hidden in the closed panel.
            cy.viewport(desktop.viewportWidth, desktop.viewportHeight);
            cy.resetAssortment();
            cy.setCompleteAssortment(true);

            // Then switch to the size of this run and load the page again,
            // so it starts in its mobile/tablet state.
            cy.viewport(viewportWidth, viewportHeight);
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
            // On mobile/tablet it is inside the panel, so search within #filter-panel.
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
    });
});

// Outside the forEach: this one only needs to run once.
describe('Filter panel on desktop', desktop, () => {
    it('Hides the Filters button and shows the panel', () => {
        cy.resetAssortment();

        cy.get('#filter-toggle-mobile').should('not.be.visible');
        cy.get('#filter-panel').should('be.visible');
    });
});
