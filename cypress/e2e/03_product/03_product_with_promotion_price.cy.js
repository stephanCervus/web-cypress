import products from '../../fixtures/products.json';

// How the price is calculated per customer is tested in the assortment
// (02_assortment/12_product_with_promotion_price). Here we only check that the
// product page SHOWS the price correctly: with and without a promotion.
describe('Checks the price on the product page', () => {
    it('Product with a promotion shows the promotion price', () => {
        const product = products.productWithPromotion;
        cy.visitProductPage(product);

        cy.get('#product-price-current')
            .should('be.visible')
            .and('contain', product.promotionPrice);
        // The normal price is shown struck through next to it
        cy.get('#product-price-original').should('contain', product.normalPrice);
        cy.get('#product-promotion-badge').should('be.visible');
    });
    it('Product without a promotion shows the normal price', () => {
        const product = products.productWithoutPromotion;
        cy.visitProductPage(product);

        cy.get('#product-price-current')
            .should('be.visible')
            .and('contain', product.normalPrice);
        cy.get('#product-price-original').should('not.exist');
        cy.get('#product-promotion-badge').should('not.exist');
    });
});
