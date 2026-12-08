// Uploads a folder (PDF) in the admin and checks that the folder page shows it.
// Two different PDFs are used: if the same file was uploaded every time,
// the test would also pass when the upload silently failed.

// Checks that the folder page shows exactly the PDF from cypress/fixtures/<fileName>
const shouldShowFolder = (fileName) => {
    cy.login();
    cy.visit('/folder');

    cy.get('#folder-viewer').invoke('attr', 'src').then((src) => {
        // encoding 'binary' -> body stays raw bytes, so its length is the file size
        cy.request({ url: src, encoding: 'binary' }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.headers['content-type']).to.include('application/pdf');

            // null -> read the fixture as raw bytes (a Buffer) instead of text
            cy.fixture(fileName, null).then((fixture) => {
                expect(response.body.length, 'file size').to.eq(fixture.byteLength);
            });
        });
    });
};

describe('Folder upload', () => {
    before(() => {
        cy.setShowFolder(true);
    });

    it('Folder page shows the newly uploaded folder', () => {
        cy.uploadFolder('folder-a.pdf');
        shouldShowFolder('folder-a.pdf');

        cy.uploadFolder('folder-b.pdf');
        shouldShowFolder('folder-b.pdf');
    });
});
