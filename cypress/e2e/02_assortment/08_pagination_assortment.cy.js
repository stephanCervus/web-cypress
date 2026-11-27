describe('Pagination assortiment test', () => {
    beforeEach(() => {
        cy.schoonAssortiment();
        cy.compleetAssortiment(true);
    })

    it('Pagina 5 openen in het assortiment pagina', () => {
        cy.get('#pagination-desktop-page-5').click();
        cy.get('#pagination-desktop-current').should('have.text', '5');
        cy.location('search').should('include', 'page=5');
    })
})