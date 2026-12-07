// Checks that the login texts set in the admin (tenant edit page) are really
// saved and shown on the login page of the shop.
import texts from "../../fixtures/loginTexts.json";

// The textarea gets one line per line, with an empty line between paragraphs.
// The app turns every line break into a <br> and every empty line into a new <p>.
const introText = texts.introParagraphs
    .map((lines) => lines.join("\n"))
    .join("\n\n");

describe("Login page texts", () => {
    before(() => {
        cy.setTenantTexts({
            "#contact_company_name-input": texts.companyName,
            "#contact_department-input": texts.department,
            "#contact_email-input": texts.email,
            "#login_intro_text-input": introText,
        });
    });

    // Empty the fields again, so the login page shows its default texts for other specs
    after(() => {
        cy.setTenantTexts({
            "#contact_company_name-input": "",
            "#contact_department-input": "",
            "#contact_email-input": "",
            "#login_intro_text-input": "",
        });
    });

    beforeEach(() => {
        // Not logged in: Cypress clears the session before every test
        cy.visit("/login");
    });

    it("Shows the intro text", () => {
        cy.get("#login-intro p").should("have.length", texts.introParagraphs.length);

        texts.introParagraphs.forEach((lines, index) => {
            lines.forEach((line) => {
                cy.get("#login-intro p").eq(index).should("contain", line);
            });
        });
    });

    it("Shows the company name and department", () => {
        cy.get("#login-contact")
            .should("contain", texts.companyName)
            .and("contain", texts.department);
    });

    it("Shows the e-mail address as a mailto link", () => {
        cy.get("#login-email")
            .should("have.attr", "href", `mailto:${texts.email}`)
            .and("contain", texts.email);
    });
});
