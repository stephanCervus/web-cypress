// Checks that the login page shows the default intro text
// when the intro text in the admin (tenant edit page) is empty.
import texts from "../../fixtures/loginTexts.json";

describe("Login page default texts", () => {
    before(() => {
        // First fill in our own text, then empty it again.
        // This proves that emptying the field really brings back the default text.
        cy.setTenantTexts({ "#login_intro_text-input": "Eigen tekst" });
        cy.setTenantTexts({ "#login_intro_text-input": "" });
    });

    beforeEach(() => {
        // Not logged in: Cypress clears the session before every test
        cy.visit("/login");
    });

    it("Shows the default intro text when the intro text is empty", () => {
        cy.get("#login-intro p").should("have.length", texts.defaultIntroParagraphs.length);

        texts.defaultIntroParagraphs.forEach((lines, index) => {
            lines.forEach((line) => {
                cy.get("#login-intro p").eq(index).should("contain", line);
            });
        });

        // The old text must be gone
        cy.get("#login-intro").should("not.contain", "Eigen tekst");
    });
});
