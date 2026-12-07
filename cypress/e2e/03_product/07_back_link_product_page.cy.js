import categories from '../../fixtures/categories.json';

const { boerenKomijn } = categories;

describe('Back link on the product page', () => {
    beforeEach(() => {
        cy.resetAssortment();
        cy.setCompleteAssortment(true);
    })

    it('Returns to the same filtered page of the assortment', () => {
        cy.selectCategoryFilter(boerenKomijn, boerenKomijn.subCategories.komijn);
        cy.get('#filter-apply').click();

        cy.get('#pagination-desktop-page-2').click();
        cy.get('#pagination-desktop-current').should('have.text', '2');
        cy.location('search').should('include', 'page=2');

        // Remember the URL parameters (filter + page) to compare them later
        cy.location('search').then((searchBefore) => {
            // Take the first product on this page. Its id looks like
            // "product-<code>-link", so the code is the part in between.
            cy.get('[id^="product-"][id$="-link"]').first().then(($link) => {
                const code = $link.attr('id').replace(/^product-|-link$/g, '');

                cy.wrap($link).click();
                cy.location('pathname').should('include', `/product/${code}`);
                cy.get('#product-name').should('be.visible');

                cy.get('#product-back-link').click();

                cy.location('pathname').should('eq', '/assortment');
                cy.location('search').should('eq', searchBefore);
                // The back link jumps to the product you came from
                cy.location('hash').should('eq', `#product-${code}`);
                cy.get('#pagination-desktop-current').should('have.text', '2');
                cy.get(`#product-${code}`).should('be.visible');
            });
        });
    })
})
