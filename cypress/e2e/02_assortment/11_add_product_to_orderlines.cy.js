import products from '../../fixtures/products.json';
['tile', 'card'].forEach((weergave) => {
    describe(`Product toevoegen aan orderregels (${weergave})`, () => {
        beforeEach(() => {
            cy.schoonAssortiment();
            cy.compleetAssortiment(true);
            cy.get(`#layout-option-${weergave}`).click();
        })

        it('Product met prijs toegevoegd aan orderregels', () => {
            cy.get(`#product-${products.webTypeI.code}-amount-increase`).click();

            cy.visit('/order');
            cy.get(`#order-line-${products.webTypeI.code}`).should('be.visible');
        })
        it('Product zonder prijs krijgt foutmelding bij het aanmaken van orderregels', () => {
            const code = products.productZonderKorting.code;

            cy.get(`#product-${code}-amount-increase`).click();

            // De JavaScript maakt deze melding aan met id: <id van het blok> + "-error"
            cy.get(`#product-${code}-amount-error`).should('be.visible');
            cy.get(`#product-${code}-amount-counter`).should('have.text', '0');
        })
    })
})