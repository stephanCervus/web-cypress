// The same test on desktop and on a phone. On desktop the orders are a table,
// on mobile every order is a card: it looks different, but the button should
// behave the same.
const sizes = [
    { name: 'desktop', viewportWidth: 1440, viewportHeight: 900 },
    { name: 'mobile', viewportWidth: 375, viewportHeight: 812 },
];

sizes.forEach(({ name, ...viewport }) => {
    // The viewport on describe() is set BEFORE beforeEach runs,
    // so the page already loads at this size
    describe(`Show button opens and closes (${name})`, viewport, () => {
        beforeEach(() => {
            cy.visitOrderStatus()
        })

        it('Can open and close the details of an order', () => {

            // Take the first VISIBLE toggle and give it an alias.
            // If the app has separate markup for the cards (and hides the table
            // on mobile), .first() alone could pick a hidden button.
            cy.get('[data-orderstatus-toggle]').filter(':visible').first().as('toggle');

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
})
