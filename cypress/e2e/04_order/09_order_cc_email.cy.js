// Checks that the "CC e-mail" set in the admin really gets a mail after an
// order is placed. Laravel sends all mail to Mailpit, which we read via its API.
import products from "../../fixtures/products.json";

const product = products.productWithPromotion;

describe("Order CC e-mail", () => {
    // A new address every run: then an old mail in Mailpit can never make the
    // test pass, and we never have to empty the Mailpit inbox.
    const ccEmail = `cypress-cc-${Date.now()}@example.com`;

    before(() => {
        cy.setOrderCcEmail(ccEmail);
    });

    it("Sends a mail about the order to the CC address", () => {
        // placeOrderWith ends with placeOrder, so it also yields the order number
        cy.placeOrderWith(product).then((orderNr) => {
            cy.waitForMail(ccEmail).then((mail) => {
                // Check that the mail is about THIS order, not just any mail
                expect(`${mail.Subject}\n${mail.Text}`).to.contain(orderNr);
            });
        });
    });
});
