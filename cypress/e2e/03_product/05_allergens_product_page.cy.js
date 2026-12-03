import products from '../../fixtures/products.json';

describe('Checks the allergens on the product page', () => {
    it('Product with allergens shows the allergen labels', () => {
        const product = products.productWithSpecifications;
        cy.visitProductPage(product);
        cy.openAccordion('allergen');

        cy.get(`#allergen-label-${product.allergenCode}`).should('be.visible');
        cy.get('#allergen-empty').should('not.exist');
    });
    it('Product without allergens shows the empty message', () => {
        cy.visitProductPage(products.productWithoutSpecifications);
        cy.openAccordion('allergen');

        cy.get('#allergen-empty').should('be.visible');
    });
});
