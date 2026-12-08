// Checks that product names in the assortment are shown in the language
// of the user. One product is enough to prove the translation works.
import products from "../../fixtures/products.json";

// Product 10000 has web type I: it only shows up in the complete assortment
const product = products.webTypeI;

const cases = [
    { user: "userOne",   languageCode: "nl", productName: "Boerenkaas Inkoop Handel" },
    { user: "userThree", languageCode: "en", productName: "Farmhouse Cheese Purchase Trade" },
    // Not supported, so the app falls back to NL
    { user: "userFour",  languageCode: "it", productName: "Boerenkaas Inkoop Handel" },
];

describe("Product name translation", () => {
    // Turn the public assortment ON once, before all tests in this file.
    // 02_disable_public_assortment runs earlier and leaves it OFF.
    before(() => {
        cy.setPublicAssortment(true);
    });

    cases.forEach(({ user, languageCode, productName }) => {
        it(`Shows "${productName}" for a user with language_code "${languageCode}"`, () => {
            cy.resetAssortment(user);
            cy.setCompleteAssortment(true);

            // Search on the article number, so the product is always on the first
            // page. The number is the same in every language, the name is not.
            cy.visit("/assortment", { qs: { search: product.code } });

            cy.get(`#product-${product.code}`)
                .should("be.visible")
                .and("contain", productName);
        });
    });
});
