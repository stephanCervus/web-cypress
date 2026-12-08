import products from '../../fixtures/products.json';

const product = products.productWithGallery;

// Checks that exactly slide <number> is shown:
// - that slide has aria-hidden="false", all other slides aria-hidden="true"
// - the track is moved so that slide is in view (slide 3 → translateX(-200%))
const shouldShowSlide = (number) => {
    cy.get(`#product-gallery-slide-${number}`).should('have.attr', 'aria-hidden', 'false');
    cy.get('[data-gallery-slide]')
        .not(`#product-gallery-slide-${number}`)
        .each(($slide) => {
            cy.wrap($slide).should('have.attr', 'aria-hidden', 'true');
        });
    cy.get('[data-gallery-track]')
        .should('have.attr', 'style')
        // -(1 - 1) * 100 is -0, which becomes "0" in a string → translateX(0%)
        .and('include', `translateX(${-(number - 1) * 100}%)`);
};

describe('Image gallery on the product page', () => {
    beforeEach(() => {
        cy.visitProductPage(product);
        // The test needs at least 3 images, otherwise thumbnail 3 does not exist
        cy.get('[data-gallery-slide]').should('have.length.at.least', 3);
    });

    it('Shows the first image when the page opens', () => {
        shouldShowSlide(1);
    });

    it('Clicking the 3rd thumbnail shows the 3rd image', () => {
        cy.get('#product-gallery-thumbnail-3').click();
        shouldShowSlide(3);
    });

    it('Next button goes through all images', () => {
        cy.get('[data-gallery-slide]').its('length').then((count) => {
            shouldShowSlide(1);
            // Click "next" until the last image; check every step on the way
            for (let number = 2; number <= count; number++) {
                cy.get('#product-gallery-next').click();
                shouldShowSlide(number);
            }
        });
    });

    it('Previous button goes back through all images', () => {
        cy.get('[data-gallery-slide]').its('length').then((count) => {
            // Start at the last image via its thumbnail, then walk back to the first
            cy.get(`#product-gallery-thumbnail-${count}`).click();
            shouldShowSlide(count);
            for (let number = count - 1; number >= 1; number--) {
                cy.get('#product-gallery-previous').click();
                shouldShowSlide(number);
            }
        });
    });

    it('Next on the last image goes back to the first', () => {
        cy.get('[data-gallery-slide]').its('length').then((count) => {
            cy.get(`#product-gallery-thumbnail-${count}`).click();
            shouldShowSlide(count);

            cy.get('#product-gallery-next').click();
            shouldShowSlide(1);
        });
    });

    it('Previous on the first image goes to the last', () => {
        cy.get('[data-gallery-slide]').its('length').then((count) => {
            shouldShowSlide(1);

            cy.get('#product-gallery-previous').click();
            shouldShowSlide(count);
        });
    });

    it('Next and previous work from a clicked thumbnail', () => {
        cy.get('#product-gallery-thumbnail-3').click();
        shouldShowSlide(3);

        cy.get('#product-gallery-previous').click();
        shouldShowSlide(2);

        cy.get('#product-gallery-next').click();
        shouldShowSlide(3);
    });
});
