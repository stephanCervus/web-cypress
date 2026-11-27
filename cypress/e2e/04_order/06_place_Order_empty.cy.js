import products from '../../fixtures/products.json';

const product = products.productMetKorting;

describe('Order plaatsen zonder producten', () => {
    beforeEach(() => {
        cy.leegAlleOrderregels();
        cy.voegAanbiedingToe(product);
    })

    it('Bestellen niet mogelijk zonder producten in de orderregels', () => {
        cy.get(`#order-line-${product.code}-delete`).click();

        cy.get(`#order-line-${product.code}`).should('not.exist');
        cy.get(`#special-offer-${product.code}-amount-counter`).should('have.text', '0');

        cy.get('#place-order-button').should('not.be.visible');
        cy.get('#order-lines-empty').should('be.visible');
    })
})