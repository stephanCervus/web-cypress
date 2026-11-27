import products from '../../fixtures/products.json';

const product = products.productMetKorting;

describe('Orderregel toevoegen', () => {
    beforeEach(() => {
        cy.leegAlleOrderregels();
    });

    it('Product uit aanbiedingenblok komt in de orderregels', () => {
        cy.get(`#special-offer-${product.code}-amount-increase`).click();
        cy.get(`#special-offer-${product.code}-amount-counter`).should('have.text', '1');

        cy.get(`#order-line-${product.code}`).should('be.visible');
    });
});
