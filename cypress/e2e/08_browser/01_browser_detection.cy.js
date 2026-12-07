// The BrowserDetection middleware checks the User-Agent header.
// If it contains "MSIE" (IE 10 and older) or "Trident" (IE 11),
// the app returns the warning page instead of the requested page.
// Note: the IE 11 user agent has no "MSIE", only "Trident".
//
// Cypress cannot run Internet Explorer, so we pretend to be IE by
// sending a fake User-Agent header with the request.
import userAgents from '../../fixtures/userAgents.json';

const warning = 'U gebruikt een verouderde browser.';

describe('Browser detection', () => {
    context('Internet Explorer', () => {
        // Both IE versions must be blocked: IE 10 is caught by "MSIE", IE 11 only by "Trident"
        ['ie10', 'ie11'].forEach((browser) => {
            it(`${browser}: shows the warning page instead of the login page`, () => {
                cy.request({ url: '/login', headers: { 'User-Agent': userAgents[browser] } })
                    .its('body')
                    .should('include', warning)
                    .and('not.include', 'customer_number-input');
            });
        });

        it('Also blocks pages other than the login page', () => {
            cy.request({ url: '/assortment', headers: { 'User-Agent': userAgents.ie11 } })
                .its('body')
                .should('include', warning);
        });

        it('Shows download links for Chrome and Edge', () => {
            cy.visit('/login', { headers: { 'User-Agent': userAgents.ie11 } });

            cy.contains('h3', warning).should('be.visible');
            // Find the links by where they point to, not by their text:
            // the text comes from the translation file and can change.
            cy.get('.browser-detection a[href*="google.com/chrome"]')
                .should('be.visible')
                .and('contain', 'Chrome');
            cy.get('.browser-detection a[href*="microsoft.com"]')
                .should('be.visible')
                .and('contain', 'Edge');
        });
    });

    context('Modern browser', () => {
        it('Chrome gets the normal login page', () => {
            cy.request({ url: '/login', headers: { 'User-Agent': userAgents.chrome } })
                .its('body')
                .should('not.include', warning)
                .and('include', 'customer_number-input');
        });
    });
});
