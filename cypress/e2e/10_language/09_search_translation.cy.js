// Checks that the search bar finds a product on its name in the language
// of the user: an EN user searches on the English name, a NL user on the Dutch one.
import products from "../../fixtures/products.json";

// Product 10000 has web type I: it only shows up in the complete assortment
const product = products.webTypeI;

const cases = [
    { user: "userOne",   languageCode: "nl", productName: "Boerenkaas Inkoop Handel" },
    { user: "userThree", languageCode: "en", productName: "Farmhouse Cheese Purchase Trade" },
    // No userFour (unsupported language) here: the fallback to NL is already
    // proven in the other specs, and searching adds nothing new to that.
];

describe("Search translation", () => {
    cases.forEach(({ user, languageCode, productName }) => {
        it(`Finds "${productName}" for a user with language_code "${languageCode}"`, () => {
            cy.resetAssortment(user);
            cy.setCompleteAssortment(true);

            // Type in the real search bar, like a user would
            cy.get("#search-desktop")
                .find('input[name="search"]')
                .type(`${productName}{enter}`);

            // Wait until the search results page is loaded before checking
            // the product (same as 06_search_assortment)
            cy.location("search").should((search) => {
                expect(new URLSearchParams(search).get("search")).to.eq(productName);
            });

            // Found via the article number, and shown with the name we searched on
            cy.get(`#product-${product.code}`)
                .should("be.visible")
                .and("contain", productName);
        });
    });
});
