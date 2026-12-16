// Checks that NO copy of the order confirmation is sent when the "CC e-mail"
// in the admin is empty. The customer must still get the confirmation.
//
// Proving that something did NOT happen is tricky: "no mail yet" could also
// mean "not sent yet". So we first wait for the customer's mail (proof that
// the mails for this order were sent), and only then count the mails.
import products from "../../fixtures/products.json";
import tenant from "../../fixtures/tenant.json";
import users from "../../fixtures/users.json";

const product = products.productWithPromotion;
const customerEmail = users.emails.userOne;

describe("Order without CC e-mail", () => {
    before(() => {
        // "" empties the field: no copy should be sent
        cy.setOrderCcEmail("");
    });

    it("Only sends the confirmation to the customer", () => {
        cy.placeOrderWith(product).then((orderNr) => {
            // 1. The customer's mail arrives: so the mails for this order were sent
            cy.waitForMail(customerEmail, { containing: orderNr });

            // 2. The copy is normally sent a few milliseconds after the customer's
            //    mail. Give it some time, so a copy that is a bit late is still caught.
            cy.wait(2000);

            // 3. Count ALL mails about this order. The order number is in the
            //    subject ("Orderbevestiging 5034"), so search on that.
            cy.request({
                url: `${tenant.mailpitUrl}/api/v1/search`,
                qs: { query: `subject:"${orderNr}"` },
            }).then(({ body }) => {
                const recipients = body.messages.flatMap((mail) =>
                    [...mail.To, ...(mail.Cc || []), ...(mail.Bcc || [])].map((to) => to.Address)
                );

                // Only the customer, nobody else
                expect(recipients).to.deep.eq([customerEmail]);
            });
        });
    });
});
