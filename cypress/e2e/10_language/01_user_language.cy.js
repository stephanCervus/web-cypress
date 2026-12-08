const cases = [
    { user: "userOne",   languageCode: "nl", expected: { lang: "nl", assortmentLink: "Assortiment" } },
    { user: "userThree", languageCode: "en", expected: { lang: "en", assortmentLink: "Assortment" } },
    { user: "userFour",  languageCode: "it", expected: { lang: "nl", assortmentLink: "Assortiment" } },
];

describe("User language", () => {
    // One test per user, generated from the table above.
    // cy.login() caches a separate session per user, so switching users is safe.
    cases.forEach(({ user, languageCode, expected }) => {
        it(`Shows the shop in "${expected.lang}" for a user with language_code "${languageCode}"`, () => {
            cy.login(user);
            cy.visit("/assortment");

            // Laravel puts the active locale in <html lang="...">
            cy.get("html").should("have.attr", "lang", expected.lang);

            // A fixed, translated text on the page: the Assortment link in the navbar.
            // Found via its href, so the test does not depend on the text it checks.
            cy.get('#navbar-items a[href$="/assortment"]')
                .should("contain", expected.assortmentLink);
        });
    });
});
