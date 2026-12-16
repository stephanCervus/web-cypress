// Checks that the text in "Uw opmerkingen" ends up in the order confirmation mail.
import products from "../../fixtures/products.json";
import users from "../../fixtures/users.json";

const product = products.productWithPromotion;
const customerEmail = users.emails.userOne;

describe("Order remarks in e-mail", () => {
    // A fixed text is fine: we only look in the mail of THIS order (its order number)
    const remarks = "Test opmerking";

    beforeEach(() => {
        cy.clearOrderLines();
        cy.addSpecialOffer(product);
    });

    it("Shows the remarks in the order confirmation mail", () => {
        cy.placeOrder({ remarks }).then((orderNr) => {
            cy.waitForMail(customerEmail, { containing: orderNr }).then((mail) => {
                // The mail is HTML-only, so check the HTML part
                expect(mail.HTML).to.contain(remarks);
            });
        });
    });
});
