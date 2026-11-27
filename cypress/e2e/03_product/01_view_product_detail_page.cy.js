import products from '../../fixtures/products.json';
//Houdt rekening met twee situaties. Een gebruiker die het volledige assortiment kan bekijken
//En een gebruiker die alleen het eigen assortiment mag inzien.

describe('Opent product pagina', () => {
    context('Gebruiker1', () => {
        beforeEach(() => {
            cy.schoonAssortiment();
        })
        context('Eigen assortiment', () => {
            it('Opent eigen assortiment', () => {
                cy.get(`#product-${products.webTypeW.code}`).should('be.visible');
                cy.get(`#product-${products.webTypeI.code}`).should('not.exist');
            })
            it('Open product pagina met product webtype W', () => {
                cy.openProductPagina(products.webTypeW);
            })
            it('Kan geen product pagina openen met product webtype I', () => {
                cy.verwachtStatus(products.webTypeI.detailUrl, 404);
            })
        })
        context('Volledige assortiment', () => {
            it('opent het volledige assortiment en opent product pagina.', () => {
                cy.compleetAssortiment(true);
                cy.get(`#product-${products.webTypeI.code}`).should('be.visible');
                cy.openProductPagina(products.webTypeI);
            })
        })
    })
    context('Gebruiker2', () => {
        beforeEach(() => {
            cy.login('gebruikerTwee');
            cy.visit('/assortment');
        })
        it('Geen compleet assortiment toggle zichtbaar', () => {
            // Eerst checken dat de andere toggle er wél staat, zodat 'not.exist' iets betekent
            cy.get('#grouped-toggle').should('exist');
            cy.get('#complete-assortment-toggle').should('not.exist');
        })
        it('Opent product pagina met webtype W', () => {
            cy.openProductPagina(products.webTypeW);
        })
        it('Kan niet een product pagina bezoeken met webtype I', () => {
            cy.verwachtStatus(products.webTypeI.detailUrl, 404);
        })
    })
})
