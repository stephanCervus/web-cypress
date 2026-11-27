import products from '../../fixtures/products.json';

const product = products.productMetKorting;

describe('Orderregel verwijderen', () => {
    beforeEach(() => {
        cy.leegAlleOrderregels();
        cy.voegAanbiedingToe(product);
    });

    it('Delete product uit orderregels met delete knop', () => {
        cy.get(`#order-line-${product.code}-delete`).click();

        cy.get(`#order-line-${product.code}`).should('not.exist');
        cy.get(`#special-offer-${product.code}-amount-counter`).should('have.text', '0');
    });

    it('Delete product uit orderregels met de decrease knop', () => {
        cy.get(`#order-line-${product.code}-amount-counter`)
            .invoke('text').invoke('trim')
            .should('eq', '1');
        cy.get(`#order-line-${product.code}-amount-decrease`).click();

        cy.get(`#order-line-${product.code}`).should('not.exist');
        cy.get(`#special-offer-${product.code}-amount-counter`).should('have.text', '0');
    })
});
