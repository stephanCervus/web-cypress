// Checks that product names in the assortment and on the product page are
// shown in the language of the user. One product is enough to prove the translation works.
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
    // Don't trust that 02_disable_public_assortment put it back: if that run
    // was stopped halfway, the setting is still OFF.
    before(() => {
        cy.setPublicAssortment(true);
    });

    // One context per user, with a test for each page that shows the name.
    // The assortment and the product page may load the name in different ways.
    cases.forEach(({ user, languageCode, productName }) => {
        context(`User with language_code "${languageCode}"`, () => {
            beforeEach(() => {
                cy.resetAssortment(user);
                cy.setCompleteAssortment(true);
            });

            it(`Shows "${productName}" in the assortment`, () => {
                // Search on the article number, so the product is always on the first
                // page. The number is the same in every language, the name is not.
                cy.visit("/assortment", { qs: { search: product.code } });

                cy.get(`#product-${product.code}`)
                    .should("be.visible")
                    .and("contain", productName);
            });

            it(`Shows "${productName}" on the product page`, () => {
                // Not cy.visitProductPage(): that checks the NL name from the
                // fixture, which would already fail for the EN user.
                // The complete assortment is ON (beforeEach), otherwise 10000 gives a 404.
                cy.visit(product.detailUrl);

                cy.get("#product-name").should("contain", productName);
            });
        });
    });
});
