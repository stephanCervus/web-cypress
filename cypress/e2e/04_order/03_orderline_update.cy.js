import products from '../../fixtures/products.json';

const product = products.productMetKorting;

describe('Orderregel aantal wijzigen', () => {
    beforeEach(() => {
        // Uitgangssituatie voor elke test: product staat precies 1x in de order
        cy.leegAlleOrderregels();
        cy.voegAanbiedingToe(product);
    });

    it('Plusje in orderregel verhoogt aantal, ook in aanbiedingenblok', () => {
        cy.get(`#order-line-${product.code}-amount-increase`).click();

        // trim vanwege de spatie in de Blade
        cy.get(`#order-line-${product.code}-amount-counter`)
            .invoke('text').invoke('trim')
            .should('eq', '2');

        cy.get(`#special-offer-${product.code}-amount-counter`).should('have.text', '2');
    });
});
