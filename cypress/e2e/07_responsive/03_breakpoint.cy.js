// Checks the breakpoints where parts of the site switch between their mobile
// and desktop layout. Things go wrong exactly at such a border (two menus at
// once, or none), so every part is tested 1px below and exactly on its border.
//
// Not every part switches at the same width (from the app's CSS):
//   navbar:       hamburger below 800px,           links from 800px
//   filter panel: behind "Filters" below 1100px,   always open from 1100px
// (Between 768 and 1100px the filter panel is a drawer from the left instead of
// a sheet from the bottom. That is only a different look, not different behaviour.)
const breakpoints = [
    {
        part: "Navbar",
        width: 800,
        check: (mobile) => {
            cy.get("#navbar-toggle").should(mobile ? "be.visible" : "not.be.visible");
            cy.get("#navbar-items").should(mobile ? "not.be.visible" : "be.visible");
        },
    },
    {
        part: "Filter panel",
        width: 1100,
        check: (mobile) => {
            cy.get("#filter-toggle-mobile").should(mobile ? "be.visible" : "not.be.visible");
            cy.get("#filter-panel").should(mobile ? "not.be.visible" : "be.visible");
        },
    },
];

describe("Breakpoints between mobile and desktop layout", () => {
    breakpoints.forEach(({ part, width, check }) => {
        context(`${part} (breakpoint ${width}px)`, () => {
            // { viewportWidth } on the it() sets the width BEFORE beforeEach runs,
            // so cy.visit() already loads the page at that width
            beforeEach(() => {
                cy.login();
                cy.visit("/assortment");
            });

            it(`Uses the mobile layout at ${width - 1}px`, { viewportWidth: width - 1, viewportHeight: 900 }, () => {
                check(true);
            });

            it(`Uses the desktop layout at ${width}px`, { viewportWidth: width, viewportHeight: 900 }, () => {
                check(false);
            });
        });
    });
});
