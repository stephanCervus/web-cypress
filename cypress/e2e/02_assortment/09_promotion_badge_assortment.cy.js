import products from '../../fixtures/products.json';
['tile', 'card'].forEach((layout) => {
    describe(`Promotion badge (${layout})`, () => {
        beforeEach(() => {
            cy.resetAssortment();
            cy.setCompleteAssortment(true);
            cy.get(`#layout-option-${layout}`).click();
        })

        it('Product with a promotion price has a badge', () => {
            cy.get(`#product-${products.productWithPromotion.code}-promotion-badge`)
                .should('be.visible')
                .and('contain', 'Aanbieding');
        })
        it('Product without a promotion has no badge', () => {
            // First check that the product IS there, otherwise 'not.exist' always passes
            cy.get(`#product-${products.productWithoutPromotion.code}`).should('be.visible');
            cy.get(`#product-${products.productWithoutPromotion.code}-promotion-badge`).should('not.exist');
        })
    })
})