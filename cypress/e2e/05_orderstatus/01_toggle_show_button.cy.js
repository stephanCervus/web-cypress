describe('Show button opens and closes', () => {
    beforeEach(() => {
        cy.visitOrderStatus()
    })

    it('Can open and close the details of an order', () => {

        // Take the first toggle and give it an alias
        cy.get('[data-orderstatus-toggle]').first().as('toggle');

        cy.get('@toggle')
            .invoke('attr', 'aria-controls')
            .then((panelId) => {
                cy.get(`#${panelId}`).as('panel')
            })

        // Initial state (closed)
        cy.get('@toggle').should('have.attr', 'aria-expanded', 'false')
        cy.get('@toggle').find('[data-toggle-label]').should('have.text', 'Toon')
        cy.get('@panel').should('not.be.visible')

        //Open
        cy.get('@toggle').click()
        cy.get('@toggle').should('have.attr', 'aria-expanded', 'true')
        cy.get('@toggle').find('[data-toggle-label]').should('have.text', 'Verberg')
        cy.get('@panel').should('be.visible')

        // Closed again
        cy.get('@toggle').click()
        cy.get('@toggle').should('have.attr', 'aria-expanded', 'false')
        cy.get('@toggle').find('[data-toggle-label]').should('have.text', 'Toon')
        cy.get('@panel').should('not.be.visible')
    })
})