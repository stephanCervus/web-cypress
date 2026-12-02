import products from '../../fixtures/products.json';
['tile', 'card'].forEach((layout) => {
    describe(`Add product to order lines (${layout})`, () => {
        beforeEach(() => {
            cy.resetAssortment();
            cy.setCompleteAssortment(true);
            cy.get(`#layout-option-${layout}`).click();
        })

        it('Product with a price is added to the order lines', () => {
            cy.get(`#product-${products.webTypeI.code}-amount-increase`).click();

            cy.visit('/order');
            cy.get(`#order-line-${products.webTypeI.code}`).should('be.visible');
        })
        it('Product without a price shows an error when added to the order lines', () => {
            const code = products.productWithoutPromotion.code;

            cy.get(`#product-${code}-amount-increase`).click();

            // The JavaScript creates this message with id: <id of the block> + "-error"
            cy.get(`#product-${code}-amount-error`).should('be.visible');
            cy.get(`#product-${code}-amount-counter`).should('have.text', '0');
        })
    })
})