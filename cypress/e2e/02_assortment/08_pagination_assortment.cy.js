describe('Assortment pagination', () => {
    beforeEach(() => {
        cy.resetAssortment();
        cy.setCompleteAssortment(true);
    })

    it('Open page 5 in the assortment', () => {
        cy.get('#pagination-desktop-page-5').click();
        cy.get('#pagination-desktop-current').should('have.text', '5');
        cy.location('search').should('include', 'page=5');
    })
    it('Next button goes from page 1 to page 2', () => {
        cy.get('#pagination-desktop-current').should('have.text', '1');

        // You can't go back on page 1
        cy.get('#pagination-desktop-prev-disabled').should('exist');
        cy.get('#pagination-desktop-prev').should('not.exist');

        cy.get('#pagination-desktop-next').click();

        cy.get('#pagination-desktop-current').should('have.text', '2');
        cy.location('search').should('include', 'page=2');
    })

    it('Previous button goes back one page from the last page', () => {
        cy.get('[id^="pagination-desktop-page-"]').last().invoke('text').then((text) => {
            const lastPage = Number(text.trim());

            cy.get(`#pagination-desktop-page-${lastPage}`).click();
            cy.get('#pagination-desktop-current').should('have.text', String(lastPage));

            // You can't go further on the last page
            cy.get('#pagination-desktop-next-disabled').should('exist');
            cy.get('#pagination-desktop-next').should('not.exist');

            cy.get('#pagination-desktop-prev').click();

            cy.get('#pagination-desktop-current').should('have.text', String(lastPage - 1));
            cy.location('search').should('include', `page=${lastPage - 1}`);
        });
    })
})