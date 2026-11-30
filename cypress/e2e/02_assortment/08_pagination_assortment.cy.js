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
    it('Volgende knop gaat van pagina 1 naar pagina 2', () => {
        cy.get('#pagination-desktop-current').should('have.text', '1');

        // Op pagina 1 kun je niet terug
        cy.get('#pagination-desktop-prev-disabled').should('exist');
        cy.get('#pagination-desktop-prev').should('not.exist');

        cy.get('#pagination-desktop-next').click();

        cy.get('#pagination-desktop-current').should('have.text', '2');
        cy.location('search').should('include', 'page=2');
    })

    it('Vorige knop gaat van de laatste pagina één pagina terug', () => {
        cy.get('[id^="pagination-desktop-page-"]').last().invoke('text').then((text) => {
            const laatste = Number(text.trim());

            cy.get(`#pagination-desktop-page-${laatste}`).click();
            cy.get('#pagination-desktop-current').should('have.text', String(laatste));

            // Op de laatste pagina kun je niet verder
            cy.get('#pagination-desktop-next-disabled').should('exist');
            cy.get('#pagination-desktop-next').should('not.exist');

            cy.get('#pagination-desktop-prev').click();

            cy.get('#pagination-desktop-current').should('have.text', String(laatste - 1));
            cy.location('search').should('include', `page=${laatste - 1}`);
        });
    })
})