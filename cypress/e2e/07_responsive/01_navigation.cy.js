// On a small screen the navbar links are hidden behind a hamburger button.
// That is the case below 800px (see 03_breakpoint), so on a phone AND on a
// tablet in portrait mode. The same tests run for both sizes.
// The options object on describe() sets the viewport for every test in it,
// BEFORE beforeEach runs, so cy.visit() already loads the page at that size.
const sizes = [
    { name: 'mobile', viewportWidth: 375, viewportHeight: 812 },  // 'iphone-x'
    { name: 'tablet', viewportWidth: 768, viewportHeight: 1024 }, // 'ipad-2'
];

const menuShouldBeClosed = () => {
    cy.get('#navbar-toggle').should('have.attr', 'aria-expanded', 'false');
    cy.get('#navbar-items').should('not.be.visible');
};

const menuShouldBeOpen = () => {
    cy.get('#navbar-toggle').should('have.attr', 'aria-expanded', 'true');
    cy.get('#navbar-items').should('be.visible');
};

// The "Folder" link is only in the menu when the admin setting "show_folder"
// is ON. Set it here ourselves instead of trusting that 09_folder put it back.
before(() => {
    cy.setShowFolder(true);
});

sizes.forEach(({ name, ...viewport }) => {
    describe(`Navigation behind the hamburger menu (${name})`, viewport, () => {
        beforeEach(() => {
            cy.login();
            cy.visit('/assortment');
        });

        it('Shows a hamburger button and hides the links', () => {
            cy.get('#navbar-toggle').should('be.visible');
            menuShouldBeClosed();
        });

        it('Opens and closes the menu with the hamburger button', () => {
            cy.get('#navbar-toggle').click();
            menuShouldBeOpen();
            cy.get('#navbar-items').within(() => {
                cy.contains('a', 'Assortiment').should('be.visible');
                cy.contains('a', 'Huidige order').should('be.visible');
                cy.contains('a', 'Orderstatus').should('be.visible');
                cy.contains('a', 'Folder').should('be.visible');
            });

            cy.get('#navbar-toggle').click();
            menuShouldBeClosed();
        });

        it('Closes the menu when tapping next to it', () => {
            cy.get('#navbar-toggle').click();
            menuShouldBeOpen();

            // The scrim is the dark layer behind the menu. Click its bottom,
            // because the menu itself lies on top of the upper part.
            cy.get('#navbar-scrim').click('bottom');
            menuShouldBeClosed();
        });

        it('Closes the menu with the Escape key', () => {
            cy.get('#navbar-toggle').click();
            menuShouldBeOpen();

            cy.get('body').type('{esc}');
            menuShouldBeClosed();
        });

        it('Navigates via a link in the menu', () => {
            cy.get('#navbar-toggle').click();
            cy.get('#navbar-items').contains('a', 'Orderstatus').click();

            cy.location('pathname').should('eq', '/order/status');
            menuShouldBeClosed();
        });
    });
});

// Outside the forEach: this one only needs to run once.
// It checks that the hamburger really is a mobile/tablet-only thing.
describe('Navigation on desktop', { viewportWidth: 1440, viewportHeight: 900 }, () => {
    it('Shows the links without hamburger', () => {
        cy.login();
        cy.visit('/assortment');

        cy.get('#navbar-toggle').should('not.be.visible');
        cy.get('#navbar-items').should('be.visible');
    });
});
