import products from '../../fixtures/products.json';

describe('Checks the nutritional values on the product page', () => {
    // The accordion is a <details> element: clicking its <summary> opens it
    const openNutrition = () => {
        cy.get('#nutrition-accordion summary').click();
        cy.get('#nutrition-accordion').should('have.attr', 'open');
    };

    it('Product with nutritional values shows the nutrition table', () => {
        const product = products.productWithNutrition;
        cy.visitProductPage(product);
        openNutrition();

        cy.get(`#nutrition-row-${product.nutritionCode}`).should('be.visible');
        cy.get('#nutrition-empty').should('not.exist');
    });
    it('Product without nutritional values shows the empty message', () => {
        cy.visitProductPage(products.productWithoutNutrition);
        openNutrition();

        cy.get('#nutrition-empty').should('be.visible');
    });
});
