import products from '../../fixtures/products.json';

const product = products.productMetKorting;

describe ('Bestelling plaatsen', () => {
    beforeEach(() => {
        cy.leegAlleOrderregels();
        cy.voegAanbiedingToe(product);
    })

    it('Bestelling plaatsen en orderstatus pagina bezoeken', () => {
        cy.get('#order-details-panel-badge')
            .invoke('text')
            .then((text) => text.replace(/\D/g, ''))
            .as('orderNr');

        cy.intercept('POST', '/order/place').as('plaatsOrder');
        cy.get('#place-order-button').click();

        cy.wait('@plaatsOrder').then(({ response }) => {
            expect(response.statusCode).to.eq(302);
        });
        cy.location('pathname').should('eq', '/order');

        cy.visit('/order/status');

        cy.get('@orderNr').then((orderNr) => {
            cy.get(`#order-${orderNr}-toggle`).click();
            cy.get(`#order-${orderNr}-line-${product.code}`).should('be.visible');
        });
    })
})