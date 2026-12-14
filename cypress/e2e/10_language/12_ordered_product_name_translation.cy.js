// Checks that the product name in the order lines is shown in the language of
// the user: on the order page and on the order status page.
// (That the name is translated in the assortment and on the product page is
// tested in 05_product_name_translation.)
import products from "../../fixtures/products.json";

// Product 10000 has an EN translation. It has web type I, so it is only in
// the complete assortment: addProductFromAssortment turns that on.
const product = products.webTypeI;

const cases = [
    { user: "userOne",   languageCode: "nl", productName: "Boerenkaas Inkoop Handel" },
    { user: "userThree", languageCode: "en", productName: "Farmhouse Cheese Purchase Trade" },
    // Not supported, so the app falls back to NL
    { user: "userFour",  languageCode: "it", productName: "Boerenkaas Inkoop Handel" },
];

describe("Ordered product name translation", () => {
    cases.forEach(({ user, languageCode, productName }) => {
        context(`User with language_code "${languageCode}"`, () => {
            beforeEach(() => {
                cy.clearOrderLines(user);
                cy.addProductFromAssortment(product, user);
            });

            it(`Shows "${productName}" in the order lines`, () => {
                cy.visit("/order");

                cy.get(`#order-line-${product.code}`)
                    .should("be.visible")
                    .and("contain", productName);
            });

            it(`Shows "${productName}" on the order status page`, () => {
                cy.placeOrder().then((orderNr) => {
                    cy.visitOrderStatus(user);
                    // The lines are folded in: open this order first
                    cy.get(`#order-${orderNr}-toggle`).click();

                    cy.get(`#order-${orderNr}-line-${product.code}`)
                        .should("be.visible")
                        .and("contain", productName);
                });
            });
        });
    });
});
