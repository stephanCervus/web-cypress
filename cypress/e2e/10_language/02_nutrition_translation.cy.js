// Checks that the nutritional values on the product page are shown in the
// language of the user. One nutritional value (energy) is enough to prove
// the translation works; all values go through the same code.
import products from "../../fixtures/products.json";

const product = products.productWithSpecifications;

const cases = [
    { user: "userOne",   languageCode: "nl", energyLabel: "Energie" },
    { user: "userThree", languageCode: "en", energyLabel: "Energy" },
    // Not supported, so the app falls back to NL
    { user: "userFour",  languageCode: "it", energyLabel: "Energie" },
];

describe("Nutritional values translation", () => {
    cases.forEach(({ user, languageCode, energyLabel }) => {
        it(`Shows "${energyLabel}" for a user with language_code "${languageCode}"`, () => {
            cy.visitProductPage(product, user);
            cy.openAccordion("nutrition");

            // The row is found via its code (the same in every language),
            // so only the text decides whether the test passes.
            // "Energie" and "Energy" do not contain each other, so a wrong
            // language makes this fail.
            cy.get(`#nutrition-row-${product.nutritionCode}`)
                .should("be.visible")
                .and("contain", energyLabel);
        });
    });
});
