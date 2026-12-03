import products from '../../fixtures/products.json';

describe('Add product to order lines from the product page', () => {
    it('Product with a price is added to the order lines', () => {
        const product = products.productSearchTest;
        cy.visitProductPage(product);

        // The counter changes BEFORE the server saved it, so wait for the POST
        // before leaving the page (otherwise cy.visit may cancel it)
        cy.intercept('POST', '/order/*').as('addToOrder');
        cy.get('#product-amount-increase').click();
        cy.wait('@addToOrder').its('response.statusCode').should('eq', 200);

        cy.visit('/order');
        cy.get(`#order-line-${product.code}`).should('be.visible');
    })
    it('Product without a price shows an error when added to the order lines', () => {
        cy.visitProductPage(products.productWithoutPrice);

        cy.get('#product-amount-increase').click();

        // The JavaScript creates this message with id: <id of the block> + "-error"
        cy.get('#product-amount-error').should('be.visible');
        cy.get('#product-amount-counter').invoke('text').invoke('trim').should('eq', '0');
    })
})
