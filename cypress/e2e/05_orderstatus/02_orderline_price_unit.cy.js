import products from '../../fixtures/products.json';

// The order status page shows each order line with the price that was saved
// when the order was placed. The amount comes from OrderLine::calculateTotalPrice:
//   per kg          -> price × weight × quantity
//   per piece / box -> price × quantity (the weight does NOT count)
const perKg = products.productWithPromotion;
const perPiece = products.productPerPiece;
const perBox = products.productPerBox;
const orderedProducts = [perKg, perPiece, perBox];

// "€ 1.234,56 / kg" -> 1234.56   ("16,00 kg" -> 16)
const parseEuro = (text) => Number(text.replace(/[^\d,]/g, '').replace(',', '.'));

describe('Order status: amount per order line depends on price_unit', () => {
    // A plain variable, not an alias: aliases are cleared between tests
    let orderNr;

    // Place ONE order for all tests in this file. Every run creates a real
    // order, so we don't want one per test.
    before(() => {
        cy.clearOrderLines();
        orderedProducts.forEach((product) => cy.addProductFromAssortment(product));
        cy.placeOrder().then((nr) => {
            orderNr = nr;
        });
    });

    beforeEach(() => {
        cy.visitOrderStatus();
        cy.get(`#order-${orderNr}-toggle`).click();
        cy.get(`#orderstatus-expand-${orderNr}`).should('be.visible');
    });

    // Reads the amount of one order line on the status page, e.g. "€ 88,00"
    const lineTotal = (product) =>
        cy.get(`#order-${orderNr}-line-${product.code}-total`).invoke('text').invoke('trim');

    it('Shows all ordered products', () => {
        cy.get(`#order-${orderNr}-lines-count`).should('contain', '3 artikelen');
        orderedProducts.forEach((product) => {
            cy.get(`#order-${orderNr}-line-${product.code}`).should('be.visible');
        });
    });

    it('Per kg: the amount is price × weight', () => {
        lineTotal(perKg).should('eq', `€ ${perKg.expectedPrice}`);
    });

    it('Per piece: the amount is just the price', () => {
        lineTotal(perPiece).should('eq', `€ ${perPiece.expectedPrice}`);
    });

    it('Per box: the amount is just the price, not × weight', () => {
        lineTotal(perBox).should('eq', `€ ${perBox.expectedPrice}`);
    });

    // The tests above check fixed amounts. This one checks that the columns
    // on the page agree with each other: amount = price (× weight) × quantity,
    // using the price, unit, weight and quantity the page itself shows.
    it('Every line amount matches its own price, unit, weight and quantity', () => {
        orderedProducts.forEach((product) => {
            const id = `#order-${orderNr}-line-${product.code}`;

            cy.get(id).then(($line) => {
                const text = (part) => $line.find(`${id}-${part}`).text().trim();

                const priceText = text('price'); // "€ 5,50 / kg"
                const price = parseEuro(priceText);
                // "kg" | "stuk" | "doos". lowercase: staging has shown both "kg" and "KG"
                const unit = priceText.split('/')[1].trim().toLowerCase();
                const weight = parseEuro(text('weight'));
                const quantity = Number(text('quantity'));
                const total = parseEuro(text('total'));

                const expected = unit === 'kg'
                    ? price * weight * quantity
                    : price * quantity;

                // Show what was read from the page, so a failure explains itself
                const read = `price "${priceText}", unit "${unit}", weight "${text('weight')}", quantity "${text('quantity')}"`;

                // closeTo: decimals in JS can give e.g. 87.99999999
                expect(total, `amount of ${product.code} (${read})`).to.be.closeTo(expected, 0.005);
            });
        });
    });
});
