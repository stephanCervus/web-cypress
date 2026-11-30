import products from '../../fixtures/products.json';
const product = products.webTypeW;

describe('Controleert kortings prijs', () => {
    describe('Gebruiker 1', () => {
        beforeEach(() => {
            cy.schoonAssortiment();
        });
        it('Gebruiker1 ziet kortingsprijs in het assortiment', () => {
            cy.get(`#product-${product.code}-price`)
                .should('be.visible')
                .and('contain', product.promotionPrice);
        });
    });
    describe('Gebruiker 2', () => {
        beforeEach(() => {
            cy.login('gebruikerTwee');
            cy.visit('/assortment');
            cy.gegroepeerd(false);
        });
        it('Gebruiker2 ziet normale prijs in het assortiment', () => {
            cy.get(`#product-${product.code}-price`).should('contain', product.normalPrice);
            cy.get(`#product-${product.code}-original-price`).should('not.exist');
        })
    })

});