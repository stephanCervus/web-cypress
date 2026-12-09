// Checks that the message after placing an order is shown in the language
// of the user. (That the message works at all is tested in
// 04_order/10_order_placed_message.)
import products from "../../fixtures/products.json";

const product = products.productWithPromotion;

const cases = [
    { user: "userOne",   languageCode: "nl", message: "Uw bestelling is geplaatst." },
    { user: "userThree", languageCode: "en", message: "Your order has been placed." },
];

describe("Order placed message translation", () => {
    cases.forEach(({ user, languageCode, message }) => {
        it(`Shows "${message}" for a user with language_code "${languageCode}"`, () => {
            cy.placeOrderWith(product, user);

            cy.get("#order-confirmation")
                .should("be.visible")
                .and("contain", message);
        });
    });
});
