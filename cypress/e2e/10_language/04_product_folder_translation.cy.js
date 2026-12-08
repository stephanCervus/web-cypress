// Checks that the product page offers the product folder (PDF) in the
// language of the user. Every language has its own file, e.g. 10091_nl.pdf
// and 10091_en.pdf.
import products from "../../fixtures/products.json";

const product = products.productWithSpecifications;

const cases = [
    { user: "userOne",   languageCode: "nl", fileName: "10091_nl.pdf" },
    { user: "userThree", languageCode: "en", fileName: "10091_en.pdf" },
    // Not supported, so the app falls back to the NL folder
    { user: "userFour",  languageCode: "it", fileName: "10091_nl.pdf" },
];

describe("Product folder translation", () => {
    cases.forEach(({ user, languageCode, fileName }) => {
        it(`Offers ${fileName} for a user with language_code "${languageCode}"`, () => {
            cy.visitProductPage(product, user);
            cy.openAccordion("pdf");

            // The file name shown on the page and the name the browser saves it as
            // (contain, not have.text: the element has whitespace around the name)
            cy.get("#pdf-file-name").should("contain", fileName);
            cy.get("#pdf-download").should("have.attr", "download", fileName);

            // The link itself (/media/<id>) does not contain the file name, so
            // only check that it really returns a PDF. Which PDF is proven by
            // the file name above.
            cy.get("#pdf-download").invoke("attr", "href").then((url) => {
                cy.request(url).then((response) => {
                    expect(response.status).to.eq(200);
                    expect(response.headers["content-type"]).to.include("application/pdf");
                });
            });
        });
    });
});
