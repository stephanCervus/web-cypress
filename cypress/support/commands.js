
// ---------- Auth ----------

// Fills in the login form and clicks Login (no session/caching)
Cypress.Commands.add("submitLoginForm", (client, username, password) => {
    cy.visit("/login");
    cy.get("#customer_number-input").type(client);
    cy.get("#username-input").should("be.enabled").type(username);
    cy.get("#password-input").should("be.enabled").type(password, { log: false });
    cy.get("#login-button").click();
});

Cypress.Commands.add("login", (user = "userOne") => {
    cy.env([user], { log: false }).then((env) => {
        if (!env[user]) {
            throw new Error(`User "${user}" not found in cypress.env.json (check the capitalization).`);
        }
        const { client, username, password } = env[user];

        cy.session([client, username], () => {
            cy.submitLoginForm(client, username, password);
            cy.location("pathname").should("not.eq", "/login");
        }, {
            // Reuse the session across ALL spec files. Without this every
            // spec logs in again and Laravel blocks the login with 429 (throttle).
            cacheAcrossSpecs: true,
            // Check whether the saved session is still valid (e.g. after the logout test).
            // If this fails, Cypress logs in again automatically.
            validate() {
                cy.request({ url: "/order", followRedirect: false })
                    .its("status")
                    .should("eq", 200);
            },
        });
    });
});

// Checks that the user was sent (back) to the login page
Cypress.Commands.add("shouldBeOnLoginPage", () => {
    cy.location("pathname").should("eq", "/login");
    cy.get("#customer_number-input").should("be.visible");
});

// ---------- General ----------

// Checks the HTTP status of a URL without opening the page
Cypress.Commands.add("expectStatus", (url, status) => {
    cy.request({ url, failOnStatusCode: false })
        .its("status")
        .should("eq", status);
});

// ---------- Assortment / product ----------

// Puts a toggle (aria-checked) in the DESIRED state: only clicks when needed.
// The toggles are remembered server-side in the session, so a previous test
// may have left them on.
Cypress.Commands.add("setToggle", (selector, on) => {
    cy.get(selector).invoke("attr", "aria-checked").then((current) => {
        if ((current === "true") !== on) {
            cy.get(selector).click();
        }
    });
    cy.get(selector).should("have.attr", "aria-checked", String(on));
});

Cypress.Commands.add("setCompleteAssortment", (on) => {
    cy.setToggle("#complete-assortment-toggle", on);
});

Cypress.Commands.add("setGrouped", (on) => {
    cy.setToggle("#grouped-toggle", on);
});

// Log in, go to the assortment and turn both toggles OFF: a fixed starting point
Cypress.Commands.add("resetAssortment", (user) => {
    cy.login(user);
    cy.visit("/assortment");
    cy.setCompleteAssortment(false);
    cy.setGrouped(false);
});

// Opens a category in the filter panel and checks one of its subcategories.
// Does NOT click "Apply", so you can select several filters first.
Cypress.Commands.add("selectCategoryFilter", (category, subCategory) => {
    cy.get(`#filter-category-${category.code}-toggle`).click();
    cy.get(`#filter-item-category-${subCategory.code}`).check();
});

// Clicks a product (fixture object) and checks that the detail page opens
Cypress.Commands.add("openProductPage", (product) => {
    cy.get(`#product-${product.code}-link`).should("be.visible").click();
    cy.url().should("include", product.detailUrl);
});

// Places an order with exactly this one product
Cypress.Commands.add("placeOrderWith", (product) => {
    cy.clearOrderLines();
    cy.addSpecialOffer(product);

    cy.intercept("POST", "/order/place").as("placeOrder");
    cy.get("#place-order-button").click();
    cy.wait("@placeOrder").its("response.statusCode").should("eq", 302);
});

// ---------- Order ----------

// Deletes all order lines one by one, until none are left.
// [data-order-line] stays here: we look for ALL lines, not one product,
// so a fixed id is not possible here.
const deleteOrderLines = () => {
    cy.get("body").then(($body) => {
        const lines = $body.find("[data-order-line]");
        if (!lines.length) return;

        cy.wrap(lines.first()).find("[data-order-line-delete]").click();
        cy.get("[data-order-line]").should("have.length", lines.length - 1);
        deleteOrderLines();
    });
};

// Log in, go to /order and clear all order lines
Cypress.Commands.add("clearOrderLines", () => {
    cy.login();
    cy.visit("/order");
    cy.get("#order-lines-panel").should("be.visible");

    deleteOrderLines();
    cy.get("[data-order-line]").should("not.exist");
});

// Adds the product once via the special offers block
Cypress.Commands.add("addSpecialOffer", (product) => {
    cy.get(`#special-offer-${product.code}-amount-increase`).click();
    cy.get(`#order-line-${product.code}`).should("be.visible");
});

// ---------- Order status ----------
Cypress.Commands.add("visitOrderStatus", (user) => {
    cy.login(user);
    cy.visit("/order/status");
});
