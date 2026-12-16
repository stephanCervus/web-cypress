// Checks the message "Uw bestelling is geplaatst." after placing an order.
import products from "../../fixtures/products.json";

const product = products.productWithPromotion;
const message = "Uw bestelling is geplaatst.";

describe("Order placed message", () => {
    beforeEach(() => {
        cy.clearOrderLines();
        cy.addSpecialOffer(product);
        // placeOrder checks the POST and waits for the confirmation message
        cy.placeOrder();
    });

    it("Shows the message after placing an order", () => {
        cy.get("#order-confirmation")
            .should("be.visible")
            .and("contain", message);
    });

    it("Does not show the message again after a reload", () => {
        cy.get("#order-confirmation").should("be.visible");

        // Laravel shows a "flash" message only once: on the next page load it
        // is gone. If it stays, the customer thinks he ordered again.
        cy.reload();
        cy.get("#order-confirmation").should("not.exist");
    });
});
