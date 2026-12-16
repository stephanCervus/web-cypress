// Checks that the order confirmation mail is sent in the language of the user.
// Laravel sends all mail to Mailpit, which we read via its API.
//
// Only the EN user: that is the one that proves the mail is translated.
// (NL is the default, so a NL mail proves nothing about translating.)
import products from "../../fixtures/products.json";
import users from "../../fixtures/users.json";

// Same product as 05_place_order: it is in the special offers block
const product = products.productWithPromotion;

const user = "userThree"; // language_code "en"
const userEmail = users.emails[user];

describe("Order confirmation translation", () => {
    it("Sends the order confirmation in English", () => {
        cy.placeOrderWith(product, user).then((orderNr) => {
            // This address gets a mail for EVERY order of userThree, so Mailpit
            // already holds old ones. Search on the order number as well, so we
            // wait for the mail of THIS order instead of taking an old one.
            cy.waitForMail(userEmail, { containing: orderNr }).then((mail) => {
                // Subject and body together, like 09_order_cc_email
                expect(`${mail.Subject}\n${mail.Text}`).to.contain("Order confirmation");
            });
        });
    });
});
