import products from '../../fixtures/products.json';
['tile', 'card'].forEach((weergave) => {
    describe(`Aanbieding label (${weergave})`, () => {
        beforeEach(() => {
            cy.schoonAssortiment();
            cy.compleetAssortiment(true);
            cy.get(`#layout-option-${weergave}`).click();
        })

        it('Product met aanbiedingsprijs heeft een label', () => {
            cy.get(`#product-${products.productMetKorting.code}-promotion-badge`)
                .should('be.visible')
                .and('contain', 'Aanbieding');
        })
        it('Product zonder aanbieding heeft geen label', () => {
            // Eerst checken dat het product er wél staat, anders slaagt 'not.exist' altijd
            cy.get(`#product-${products.productZonderKorting.code}`).should('be.visible');
            cy.get(`#product-${products.productZonderKorting.code}-promotion-badge`).should('not.exist');
        })
    })
})