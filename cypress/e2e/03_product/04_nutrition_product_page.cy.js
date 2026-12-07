import products from '../../fixtures/products.json';

describe('Checks the nutritional values on the product page', () => {
    it('Product with nutritional values shows the nutrition table', () => {
        const product = products.productWithSpecifications;
        cy.visitProductPage(product);
        cy.openAccordion('nutrition');

        cy.get(`#nutrition-row-${product.nutritionCode}`)
            .should('be.visible')
            .and('contain', 'kcal');
        cy.get('#nutrition-empty').should('not.exist');

        cy.get('#nutrition-row-IJ').should('not.be.visible');
        cy.get('#nutrition-show-all').click();
        cy.get('#nutrition-row-IJ')
            .should('be.visible')
            .and('contain', 'Ijzer');
    });
    it('Product without nutritional values shows the empty message', () => {
        cy.visitProductPage(products.productWithoutSpecifications);
        cy.openAccordion('nutrition');

        cy.get('#nutrition-empty').should('be.visible');
    });
});
