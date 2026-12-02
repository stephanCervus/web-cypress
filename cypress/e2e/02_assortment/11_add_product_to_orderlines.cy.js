import products from '../../fixtures/products.json';
['tile', 'card'].forEach((layout) => {
    describe(`Add product to order lines (${layout})`, () => {
        beforeEach(() => {
            cy.resetAssortment();
            cy.setCompleteAssortment(true);
            cy.get(`#layout-option-${layout}`).click();
        })

        it('Product with a price is added to the order lines', () => {
            // The counter changes BEFORE the server saved it, so wait for the POST
            // before leaving the page (otherwise cy.visit may cancel it)
            cy.intercept('POST', '/order/*').as('addToOrder');
            cy.get(`#product-${products.webTypeI.code}-amount-increase`).click();
            cy.wait('@addToOrder').its('response.statusCode').should('eq', 200);

            cy.visit('/order');
            cy.get(`#order-line-${products.webTypeI.code}`).should('be.visible');
        })
        it('Product without a price shows an error when added to the order lines', () => {
            const code = products.productWithoutPrice.code;

            // Search on the article number, so the product does not have to be on the first page
            cy.visit('/assortment', { qs: { search: code } });
            cy.get(`#product-${code}`).should('have.class', `product-${layout}`);

            cy.get(`#product-${code}-amount-increase`).click();

            // The JavaScript creates this message with id: <id of the block> + "-error"
            cy.get(`#product-${code}-amount-error`).should('be.visible');
            cy.get(`#product-${code}-amount-counter`).invoke('text').invoke('trim').should('eq', '0');
        })
    })
})
