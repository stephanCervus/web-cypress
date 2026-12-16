// Places an order on a phone, from start to finish.
// On mobile the order page looks completely different: everything is stacked,
// the special offers are at the bottom and the buttons are somewhere else.
// A typical mobile bug is a button that is covered by another element: then
// Cypress refuses the click ("element is covered by another element").
import products from "../../fixtures/products.json";
import viewports from "../../fixtures/viewports.json";

const product = products.productWithPromotion;

describe("Place an order on a phone", viewports.mobile, () => {
    beforeEach(() => {
        // clearOrderLines only works on /order, so it works at phone size too
        cy.clearOrderLines();
    });

    it("Adds a product, changes the amount and places the order", () => {
        // 1. Add the product via the special offers block (at the bottom on mobile;
        //    .click() scrolls to it first, like a user would)
        cy.addSpecialOffer(product);

        // 2. Change the amount with the + in the order line
        cy.get(`#order-line-${product.code}-amount-increase`).click();
        cy.get(`#order-line-${product.code}-amount-counter`)
            .invoke("text").invoke("trim")
            .should("eq", "2");

        // 3. Place the order. placeOrder clicks "Bestelling plaatsen", checks the
        //    POST and waits for the confirmation message
        cy.placeOrder();

        // 4. The customer sees the confirmation, and the order lines are empty again
        cy.get("#order-confirmation").should("be.visible");
        cy.get("#order-lines-empty").should("be.visible");
    });
});
