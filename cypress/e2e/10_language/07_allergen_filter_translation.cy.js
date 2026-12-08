// Checks that the allergen names in the filter panel of the assortment are
// shown in the language of the user. We only fold the group open; no filtering needed.
import allergens from "../../fixtures/allergens.json";

// Milk (ML): "Melk" and "Milk" are clearly different words, the same
// allergen we check on the product page (03_allergen_translation)
const allergen = allergens.milk;
const group = "#filter-type-allergen";

const cases = [
    { user: "userOne",   languageCode: "nl", allergenName: "Melk" },
    { user: "userThree", languageCode: "en", allergenName: "Milk" },
    // Not supported, so the app falls back to NL
    { user: "userFour",  languageCode: "it", allergenName: "Melk" },
];

describe("Allergen filter translation", () => {
    cases.forEach(({ user, languageCode, allergenName }) => {
        it(`Shows "${allergenName}" for a user with language_code "${languageCode}"`, () => {
            cy.resetAssortment(user);
            cy.setCompleteAssortment(true);
            // The allergen group is closed on page load, so always fold it open
            cy.openAllergenGroup();

            // Milk sits behind the "show more" button of the allergens:
            // click it, so the user can really see the name
            cy.get(`${group} .filter-show-more`)
                .should("have.attr", "aria-expanded", "false")
                .click();

            // Found via the allergen code (the same in every language),
            // so only the text decides whether the test passes.
            cy.get(`#filter-choice-${allergen.code}`)
                .scrollIntoView()
                .should("be.visible")
                .and("contain", allergenName);
        });
    });
});
