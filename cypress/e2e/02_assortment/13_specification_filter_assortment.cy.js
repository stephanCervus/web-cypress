import products from '../../fixtures/products.json';
import allergens from '../../fixtures/allergens.json';

describe('Allergenen filter', () => {
    const allergeen = allergens.koemelk;

    // Klapt de groep "Allergenen" open en geeft de rij van dit allergeen terug.
    // richting: 'include' (✓ met) of 'exclude' (⦸ zonder)
    const kiesAllergeen = (richting) => {
        cy.get('#filter-type-allergen-toggle').click();
        cy.get(`#filter-choice-${allergeen.code}`)
            .find(`.filter-choice__button--${richting}`)
            .should('be.visible')
            .click();
    };

    beforeEach(() => {
        cy.schoonAssortiment();
        cy.compleetAssortiment(true);
    })

    it('Filter "met" toont alleen producten mét het allergeen', () => {
        kiesAllergeen('include');
        cy.get('#filter-apply').click();

        cy.get(`#product-${products.productMetKoemelk.code}`).should('be.visible');
        cy.get(`#product-${products.productZonderKoemelk.code}`).should('not.exist');
    })

    it('Filter "zonder" toont alleen producten zónder het allergeen', () => {
        kiesAllergeen('exclude');
        cy.get('#filter-apply').click();

        cy.get(`#product-${products.productZonderKoemelk.code}`).should('be.visible');
        cy.get(`#product-${products.productMetKoemelk.code}`).should('not.exist');
    })
})
