import products from '../../fixtures/products.json';

// Uses two test users: one with a discount and one without.
// The product with a promotion has no end date, so the promotion always stays active.
// The product without a promotion must NOT get a promotion price for either test user.

describe('Special offers', () => {
    it('Only shows products with a promotion in the special offers block', () => {
        cy.login();
        cy.visit('/order');
        cy.get(`#special-offer-${products.productWithPromotion.code}`).should('be.visible');
        cy.get(`#special-offer-${products.productWithoutPromotion.code}`).should('not.exist');
    })
    it('Shows a message when there are no special offers', () => {
        cy.login('userTwo');
        cy.visit('/order');
        cy.get('#special-offers-empty')
            .should('be.visible')
            .and('contain', 'Momenteel zijn er geen aanbiedingen beschikbaar.');
        // Class instead of id: we check that there is NO special offer at all
        cy.get('.special-offers-content').should('not.exist');
    })
})