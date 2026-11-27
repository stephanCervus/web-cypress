import products from '../../fixtures/products.json';

const orderd = products.productMetKorting;
const notOrderd = products.productZonderKorting;

describe('Eerder besteld label', () => {
    before(() => {
        cy.plaatsBestellingMet(orderd);
    });

    ['tile', 'card'].forEach((weergave) => {
        describe(`weergave: ${weergave}`, () => {
            beforeEach(() => {
                cy.schoonAssortiment();
                cy.compleetAssortiment(true);
                cy.get(`#layout-option-${weergave}`).click();
            });

            it('Product uit de vorige bestelling heeft het label', () => {
                cy.get(`#product-${orderd.code}-previously-ordered-badge`)
                    .should('be.visible')
                    .and('contain', 'Eerder besteld');
            });

            it('Product dat niet besteld is heeft geen label', () => {
                cy.get(`#product-${notOrderd.code}`).should('be.visible');
                cy.get(`#product-${notOrderd.code}-previously-ordered-badge`).should('not.exist');
            });
        });
    });
});

