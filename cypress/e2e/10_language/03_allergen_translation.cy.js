// Checks that the allergens on the product page are shown in the language
// of the user. One allergen (milk) is enough to prove the translation works;
// all allergens go through the same code.
import products from "../../fixtures/products.json";

const product = products.productWithSpecifications;

const cases = [
    { user: "userOne",   languageCode: "nl", milkLabel: "Melk" },
    { user: "userThree", languageCode: "en", milkLabel: "Milk" },
    // Not supported, so the app falls back to NL
    { user: "userFour",  languageCode: "it", milkLabel: "Melk" },
];

describe("Allergens translation", () => {
    cases.forEach(({ user, languageCode, milkLabel }) => {
        it(`Shows "${milkLabel}" for a user with language_code "${languageCode}"`, () => {
            cy.visitProductPage(product, user);
            cy.openAccordion("allergen");

            // Found via the allergen code (the same in every language),
            // so only the text decides whether the test passes.
            cy.get(`#allergen-label-${product.allergenCode}`)
                .should("be.visible")
                .and("contain", milkLabel);
        });
    });
});
