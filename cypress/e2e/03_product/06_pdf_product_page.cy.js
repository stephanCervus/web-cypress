import products from '../../fixtures/products.json';

describe('Checks the product folder (PDF) on the product page', () => {
    context('Product with a folder', () => {
        const product = products.productWithFolder;

        beforeEach(() => {
            cy.visitProductPage(product);
            cy.openAccordion('pdf');
        });
        it('Shows the file name', () => {
            cy.get('#pdf-file-name').should('be.visible').and('not.be.empty');
            cy.get('#pdf-empty').should('not.exist');
        });
        it('Open button opens the PDF in a new tab', () => {
            // Cypress cannot follow a new tab, so check the link instead of clicking it
            cy.get('#pdf-open')
                .should('have.attr', 'target', '_blank')
                .and('have.attr', 'href')
                .and('include', product.pdfPath);

            cy.get('#pdf-open').invoke('attr', 'href').then((url) => cy.expectPdf(url));
        });
        it('Download button downloads the PDF with its file name', () => {
            // The download attribute makes the browser save the file instead of
            // opening it. It should carry the same name as shown on the page.
            cy.get('#pdf-file-name').invoke('text').then((fileName) => {
                cy.get('#pdf-download').should('have.attr', 'download', fileName.trim());
            });

            cy.get('#pdf-download').invoke('attr', 'href').then((url) => cy.expectPdf(url));
        });
    });
    context('Product without a folder', () => {
        it('Shows the empty message', () => {
            cy.visitProductPage(products.productWithoutSpecifications);
            cy.openAccordion('pdf');

            cy.get('#pdf-empty').should('be.visible');
            cy.get('#pdf-file-name').should('not.exist');
        });
    });
});
