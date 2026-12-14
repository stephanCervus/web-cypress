// Checks that the admin can NOT be logged into with a wrong password.
// We use the REAL admin e-mail address with a wrong password: that is the
// realistic case (someone who knows or guesses the address).
import tenant from "../../fixtures/tenant.json";

describe("Admin login with invalid credentials", () => {
    it("Wrong password: admin stays on /admin/login and sees an error", () => {
        cy.fixture("users").then(({ invalidUser }) => {
            cy.env(["admin"], { log: false }).then(({ admin }) => {
                // The admin runs on another origin (localhost) than the shop,
                // so everything happens inside cy.origin(), like in adminLogin
                cy.origin(
                    tenant.adminUrl,
                    { args: { email: admin.email, password: invalidUser.password } },
                    ({ email, password }) => {
                        cy.visit("/admin/login");
                        cy.get("#email-input").type(email);
                        cy.get("#password-input").type(password, { log: false });
                        cy.get("#admin-login-button").click();

                        cy.location("pathname").should("eq", "/admin/login");
                        cy.get("#admin-login-error")
                            .should("be.visible")
                            .and("contain", "De opgegeven inloggegevens zijn onjuist.");
                    }
                );
            });
        });
    });
});
