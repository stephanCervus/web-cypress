import viewports from "../../fixtures/viewports.json";

// Logging out on a phone. On desktop the logout button sits under the user
// menu ("Thijs ▾"); on mobile it is at the bottom of the hamburger menu.
// That is a different button in a different place, so it gets its own test.

describe("Logout on a phone", viewports.mobile, () => {
    beforeEach(() => {
        cy.login();
        cy.visit("/assortment");
    });

    it("Logs out via the hamburger menu", () => {
        cy.get("#navbar-toggle").click();

        cy.get("#navbar-items").within(() => {
            cy.contains("Ingelogd als").should("be.visible");
            cy.contains("Uitloggen").should("be.visible").click();
        });
        cy.shouldBeOnLoginPage();

        // Really logged out: a page that needs a login sends you back
        cy.visit("/order");
        cy.shouldBeOnLoginPage();
    });
});
