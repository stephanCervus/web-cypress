// Checks the fallback for a product WITHOUT an English translation:
// an EN user must then see the Dutch name (not an empty name or a key).
//
// This is a different case than userFour in the other specs: there the
// LANGUAGE is unknown, here the language is known but the PRODUCT has
// no translation for it.
import products from "../../fixtures/products.json";

// 2100G has no EN translation, only the NL name
const product = products.webTypeW;
const user = "userThree"; // language_code "en"

describe("Product name fallback to NL", () => {
    beforeEach(() => {
        // Complete assortment OFF: 2100G is in the normal assortment
        cy.resetAssortment(user);
    });

    it("Shows the NL name in the assortment", () => {
        cy.visit("/assortment", { qs: { search: product.code } });

        // First prove the page really is in English. Otherwise this test would
        // also pass when the whole language switch is broken.
        cy.get("html").should("have.attr", "lang", "en");

        cy.get(`#product-${product.code}`)
            .should("be.visible")
            .and("contain", product.name);
    });

    it("Shows the NL name on the product page", () => {
        cy.visit(product.detailUrl);
        cy.get("html").should("have.attr", "lang", "en");

        cy.get("#product-name").should("contain", product.name);
    });
});
