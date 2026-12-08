// Checks that the category names in the filter panel are shown in the
// language of the user. We only fold the category open; no filtering needed.
import categories from "../../fixtures/categories.json";

const category = categories.boeren;                     // code 10
const subCategory = category.subCategories.boerenkaas;  // code 1001

const cases = [
    { user: "userOne",   languageCode: "nl", categoryName: "Boeren",                    subCategoryName: "Boerenkaas" },
    { user: "userThree", languageCode: "en", categoryName: "Farmers cheese (raw milk)", subCategoryName: "Farmers cheese" },
    // Not supported, so the app falls back to NL
    { user: "userFour",  languageCode: "it", categoryName: "Boeren",                    subCategoryName: "Boerenkaas" },
];

describe("Category translation", () => {
    cases.forEach(({ user, languageCode, categoryName, subCategoryName }) => {
        it(`Shows "${categoryName}" / "${subCategoryName}" for a user with language_code "${languageCode}"`, () => {
            cy.resetAssortment(user);
            // Category 10 is only listed in the filter panel when the
            // complete assortment is ON
            cy.setCompleteAssortment(true);
            cy.openCategoryGroup(category);

            // Main category: the text on the toggle button of the group.
            // matchCase: false, so "Farmers cheese" and "farmers cheese" both pass:
            // we test the language, not the capital letters.
            cy.get(`#filter-category-${category.code}-toggle`)
                .contains(categoryName, { matchCase: false });

            // Subcategory: the text sits in the <label> around the checkbox
            cy.get(`#filter-item-category-${subCategory.code}`)
                .parent("label")
                .contains(subCategoryName, { matchCase: false });
        });
    });
});
