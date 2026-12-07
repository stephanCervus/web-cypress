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

        // The button carries its own texts (data-label-show / data-label-hide).
        // Compare against those, so the test keeps working when the wording changes.
        cy.get('@toggle').then(($toggle) => {
            const showLabel = $toggle.attr('data-label-show');
            const hideLabel = $toggle.attr('data-label-hide');

            // Initial state (closed)
            cy.get('@toggle').should('have.attr', 'aria-expanded', 'false')
            cy.get('@toggle').find('[data-toggle-label]').should('have.text', showLabel)
            cy.get('@panel').should('not.be.visible')

            // Open
            cy.get('@toggle').click()
            cy.get('@toggle').should('have.attr', 'aria-expanded', 'true')
            cy.get('@toggle').find('[data-toggle-label]').should('have.text', hideLabel)
            cy.get('@panel').should('be.visible')

            // Closed again
            cy.get('@toggle').click()
            cy.get('@toggle').should('have.attr', 'aria-expanded', 'false')
            cy.get('@toggle').find('[data-toggle-label]').should('have.text', showLabel)
            cy.get('@panel').should('not.be.visible')
        })
    })
})
