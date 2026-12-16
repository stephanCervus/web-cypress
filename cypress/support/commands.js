import tenant from "../fixtures/tenant.json";


// ---------- Auth ----------

// Fills in the login form and clicks Login (no session/caching)
Cypress.Commands.add("submitLoginForm", (client, username, password, { remember = false } = {}) => {
    cy.visit("/login");
    cy.get("#customer_number-input").type(client);
    cy.get("#username-input").should("be.enabled").type(username);
    cy.get("#password-input").should("be.enabled").type(password, { log: false });
    if (remember) {
        cy.get("#remember").check();
    }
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

// Opens (folds out) a group in the filter panel, e.g. "#filter-type-allergen".
// A group with an active filter is already open on page load: clicking the
// toggle would then CLOSE it, so only click when it is still closed.
Cypress.Commands.add("openFilterGroup", (group) => {
    cy.get(group).then(($group) => {
        if (!$group.hasClass("filter-group--open")) {
            cy.get(`${group}-toggle`).click();
        }
    });
    cy.get(group).should("have.class", "filter-group--open");
});

// Opens the "Allergenen" group in the filter panel
Cypress.Commands.add("openAllergenGroup", () => {
    cy.openFilterGroup("#filter-type-allergen");
});

// Opens (folds out) a category group in the filter panel, without selecting anything
Cypress.Commands.add("openCategoryGroup", (category) => {
    const group = `#filter-category-${category.code}`;

    // Groups that do not fit in the panel get filter-group--overflow and are
    // hidden (display: none) until "show more" is clicked. How many fit depends
    // on the screen height, so only click "show more" when the group is hidden.
    cy.get(group).then(($group) => {
        if (!$group.is(":visible")) {
            cy.get("#filter-group-category-show-more").click();
        }
    });
    cy.get(group).should("be.visible");

    cy.openFilterGroup(group);
});

// Opens a category in the filter panel and checks one of its subcategories.
// Does NOT click "Apply", so you can select several filters first.
Cypress.Commands.add("selectCategoryFilter", (category, subCategory) => {
    const group = `#filter-category-${category.code}`;
    cy.openCategoryGroup(category);

    // Same for subcategories: categories with many of them show only the
    // first few, the rest sit behind the group's own "show all" button.
    cy.get(`#filter-item-category-${subCategory.code}`)
        .parent("label")
        .then(($label) => {
            // Check the class, not visibility: the group is still animating open
            if ($label.hasClass("filter-option--overflow")) {
                cy.get(`${group}-show-more`).click();
            }
        });

    // The real checkbox is invisible and has pointer-events: none (a styled box
    // is drawn next to it), so click the visible box like a user would.
    cy.get(`#filter-item-category-${subCategory.code}`)
        .siblings(".filter-item__box")
        .click();
    cy.get(`#filter-item-category-${subCategory.code}`).should("be.checked");
});

// Opens the "Allergenen" group in the filter panel and clicks the include (✓ with)
// or exclude (⦸ without) button of one allergen.
// direction: 'include' or 'exclude'. Does NOT click "Apply".
Cypress.Commands.add("selectAllergenFilter", (allergen, direction) => {
    cy.openAllergenGroup();

    cy.get(`#filter-choice-${allergen.code}`)
        .find(`.filter-choice__button--${direction}`)
        .should("be.visible")
        .click();
});

// Clicks a product (fixture object) and checks that the detail page opens
Cypress.Commands.add("openProductPage", (product) => {
    cy.get(`#product-${product.code}-link`).should("be.visible").click();
    cy.url().should("include", product.detailUrl);
});

// Checks that a URL really returns a PDF, without opening a new tab.
// Usage: cy.get("#pdf-open").invoke("attr", "href").then((url) => cy.expectPdf(url))
Cypress.Commands.add("expectPdf", (url) => {
    cy.request(url).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.headers["content-type"]).to.include("application/pdf");
    });
});

// Log in, turn the complete assortment ON and open the product page directly.
// The toggle is remembered server-side in the session, so products of web
// type I (only in the complete assortment) are reachable afterwards and do not 404.
Cypress.Commands.add("visitProductPage", (product, user) => {
    cy.resetAssortment(user);
    cy.setCompleteAssortment(true);
    cy.visit(`/product/${product.code}`);
    cy.get("#product-name").should("contain", product.name);
});

// Opens an accordion on the product page, e.g. cy.openAccordion("nutrition").
// The accordion is a <details> element: clicking its <summary> opens it.
Cypress.Commands.add("openAccordion", (name) => {
    cy.get(`#${name}-accordion summary`).click();
    cy.get(`#${name}-accordion`).should("have.attr", "open");
});

// Places an order with exactly this one product.
// user is optional (default: userOne), e.g. cy.placeOrderWith(product, "userThree")
Cypress.Commands.add("placeOrderWith", (product, user) => {
    cy.clearOrderLines(user);
    cy.addSpecialOffer(product);
    cy.placeOrder();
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
        // Wait for the server: the app only removes the row after the DELETE
        // succeeded, and silently keeps it when the DELETE fails.
        cy.wait("@deleteLine").its("response.statusCode").should("be.oneOf", [200, 204]);
        cy.get("[data-order-line]").should("have.length", lines.length - 1);
        deleteOrderLines();
    });
};

// The "Afleverdatum" field on /order. It has no id yet, so we use its classes.
// TODO: ask the developers for an id (e.g. #delivery-date-input) and use that.
const deliveryDateInput = "input.form-group__field[readonly]";

// The app shows a placeholder ("Geen datums beschikbaar") only when there are
// NO delivery dates; with dates the placeholder is empty. We check for an empty
// placeholder instead of the Dutch text, so it also works for English users.
const hasDeliveryDates = ($input) => !$input.first().attr("placeholder");

// Makes sure the customer can choose a delivery date. Without one the app
// refuses the order. When no dates are left, fetch new ones via the admin.
// Expects to be logged in as `user` and to be on /order.
Cypress.Commands.add("ensureDeliveryDates", (user) => {
    cy.get(deliveryDateInput).then(($input) => {
        if (hasDeliveryDates($input)) return;

        cy.syncDeliveryDates();
        // syncDeliveryDates switches to the admin session, so log back in
        cy.login(user);
        cy.visit("/order");
        cy.get(deliveryDateInput).should(($input) => {
            expect(hasDeliveryDates($input), "delivery dates available after syncing").to.be.true;
        });
    });
});

// Log in, go to /order and clear all order lines.
// Also makes sure there are delivery dates, because every spec that places an
// order starts here (directly or via placeOrderWith).
// user is optional: without it cy.login() uses its default (userOne)
Cypress.Commands.add("clearOrderLines", (user) => {
    cy.login(user);
    // Register once; every cy.wait("@deleteLine") waits for the NEXT delete
    cy.intercept("DELETE", "/order/lines/*").as("deleteLine");
    cy.visit("/order");
    cy.get("#order-lines-panel").should("be.visible");
    cy.ensureDeliveryDates(user);

    deleteOrderLines();
    cy.get("[data-order-line]").should("not.exist");
});

// Adds the product once via the special offers block
Cypress.Commands.add("addSpecialOffer", (product) => {
    cy.get(`#special-offer-${product.code}-amount-increase`).click();
    cy.get(`#order-line-${product.code}`).should("be.visible");
});

// Adds the product once via the complete assortment.
// Use this for products that are NOT in the special offers block.
// Searches on the article number first, so it also works when the product
// is not on the first page of the assortment. The article number is unique,
// a name can match several products.
// user is optional (default: userOne), e.g. cy.addProductFromAssortment(product, "userThree")
Cypress.Commands.add("addProductFromAssortment", (product, user) => {
    cy.resetAssortment(user);
    cy.setCompleteAssortment(true);

    // Open the search results directly instead of typing + {enter}.
    // After {enter} Chrome is still loading the new page while Cypress
    // already continues, so the click could land during the page load.
    // cy.visit() waits until the page is fully loaded.
    // (The search box itself is tested in 06_search_assortment.)
    cy.visit("/assortment", { qs: { search: product.code } });

    // The app sets the counter to 1 BEFORE the server has saved it.
    // So wait for the POST itself, otherwise cy.visit('/order') may cancel it.
    cy.intercept("POST", "/order/*").as("addToOrder");
    cy.get(`#product-${product.code}-amount-increase`).click();
    cy.wait("@addToOrder").its("response.statusCode").should("eq", 200);
});

// Places the order with the CURRENT order lines and yields its order number.
// Usage: cy.placeOrder().then((orderNr) => { ... })
// The number is read from the badge "Webordernummer 1234" BEFORE placing,
// because that badge belongs to the order that is still open.
// remarks is optional: the text for the "Uw opmerkingen" field
Cypress.Commands.add("placeOrder", ({ remarks } = {}) => {
    cy.visit("/order");
    if (remarks) {
        cy.get("#remarks-input").clear().type(remarks);
    }
    cy.get("#order-details-panel-badge")
        .invoke("text")
        // .should() right after .invoke() retries until a number is visible
        .should("match", /\d+/)
        .then((text) => {
            const orderNr = text.replace(/\D/g, "");

            cy.intercept("POST", "/order/place").as("placeOrder");
            cy.get("#place-order-button").click();
            cy.wait("@placeOrder").its("response.statusCode").should("eq", 302);

            // A 302 alone proves nothing: Laravel ALSO redirects (302) back to
            // /order when it refuses the order, e.g. without a delivery date.
            // So wait for either the success message or the error, and stop
            // with a clear message when it is the error.
            cy.get("#order-confirmation, #delivery-date-error")
                .should("be.visible")
                .then(($el) => {
                    if ($el.is("#delivery-date-error")) {
                        throw new Error(`Order ${orderNr} was NOT placed: no delivery date chosen ("${$el.text().trim()}").`);
                    }
                });

            // Last command in the .then() = what placeOrder yields
            cy.wrap(orderNr, { log: false });
        });
});

// ---------- Admin ----------

// The admin runs on a DIFFERENT origin (localhost) than the shop (staging.nton).
// Cypress only lets you work on another origin inside cy.origin(), and custom
// commands are not available in there, so the steps are written out in full.

// Logs in as the admin test user (cypress.env.json -> "admin")
Cypress.Commands.add("adminLogin", () => {
    cy.env(["admin"], { log: false }).then(({ admin }) => {
        if (!admin) {
            throw new Error('"admin" not found in cypress.env.json.');
        }

        cy.session(["admin", admin.email], () => {
            // args: cy.origin runs in a separate context, variables from
            // outside have to be passed in explicitly
            cy.origin(tenant.adminUrl, { args: admin }, ({ email, password }) => {
                cy.visit("/admin/login");
                cy.get("#email-input").type(email);
                cy.get("#password-input").type(password, { log: false });
                cy.get("#admin-login-button").click();
                cy.location("pathname").should("not.eq", "/admin/login");
            });
        }, {
            // Same reason as cy.login(): avoid logging in again for every spec
            cacheAcrossSpecs: true,
            validate() {
                cy.request({ url: `${tenant.adminUrl}/admin`, followRedirect: false })
                    .its("status")
                    .should("eq", 200);
            },
        });
    });
});

// Turns a switch on the tenant edit page ON or OFF and saves it.
// input = the id of the checkbox, e.g. "#public_assortment-input"
Cypress.Commands.add("setTenantSetting", (input, on) => {
    cy.adminLogin();

    cy.origin(tenant.adminUrl, { args: { id: tenant.id, input, on } }, ({ id, input, on }) => {
        cy.visit(`/admin/tenants/${id}/edit`);

        cy.get(input).then(($input) => {
            // Already in the desired state: saving and reloading would only cost time
            if ($input.prop("checked") === on) {
                cy.log(`${input} is already ${on ? "on" : "off"}, nothing to save`);
                return;
            }

            if (on) {
                cy.get(input).check();
            } else {
                cy.get(input).uncheck();
            }
            cy.get("#shop-settings-save").click();

            // Reload and check that the server really saved it
            cy.visit(`/admin/tenants/${id}/edit`);
            cy.get(input).should(on ? "be.checked" : "not.be.checked");
        });
    });
});

// Fills in text fields on the tenant edit page and saves them.
// fields = { "#input-id": "value", ... }. An empty string "" empties the field.
Cypress.Commands.add("setTenantTexts", (fields) => {
    cy.adminLogin();

    cy.origin(tenant.adminUrl, { args: { id: tenant.id, fields } }, ({ id, fields }) => {
        cy.visit(`/admin/tenants/${id}/edit`);

        // Wait until every field is on the page, then compare all of them at once
        Object.keys(fields).forEach((input) => cy.get(input));
        cy.get("body").then(($body) => {
            const allSame = Object.entries(fields)
                .every(([input, value]) => $body.find(input).val() === value);

            // Every field already has the desired text: nothing to save
            if (allSame) {
                cy.log("Tenant texts are already set, nothing to save");
                return;
            }

            Object.entries(fields).forEach(([input, value]) => {
                cy.get(input).clear();
                // .type("") throws an error, so only type when there is something to type
                if (value) {
                    cy.get(input).type(value, { delay: 0 });
                }
            });
            cy.get("#tenant-settings-save").click();

            // Reload and check that the server really saved every field
            cy.visit(`/admin/tenants/${id}/edit`);
            Object.entries(fields).forEach(([input, value]) => {
                cy.get(input).should("have.value", value);
            });
        });
    });
});

// Turns the "Publiek assortiment" setting of the tenant ON or OFF
Cypress.Commands.add("setPublicAssortment", (on) => {
    cy.setTenantSetting("#public_assortment-input", on);
});

// Turns the "Folder tonen" setting of the tenant ON or OFF
Cypress.Commands.add("setShowFolder", (on) => {
    cy.setTenantSetting("#show_folder-input", on);
});

// Uploads a PDF from cypress/fixtures as the tenant's folder.
// fileName = e.g. "folder-a.pdf"
Cypress.Commands.add("uploadFolder", (fileName) => {
    cy.adminLogin();

    // Catch the upload request, so we can wait until the server has saved the
    // file. Without this the next command (often cy.login, which empties the
    // page) could start before the upload is done and cancel it.
    // Registered OUT here: an intercept works for every origin, and the
    // cy.wait below also runs out here.
    cy.intercept("POST", `${tenant.adminUrl}/admin/**`).as("uploadFolder");

    // selectFile can not read a file from disk inside cy.origin(), so read it
    // out here as a base64 string (plain text, safe to pass in via args)...
    cy.fixture(fileName, "base64").then((base64) => {
        cy.origin(tenant.adminUrl, { args: { id: tenant.id, fileName, base64 } }, ({ id, fileName, base64 }) => {
            cy.visit(`/admin/tenants/${id}/edit`);

            // ...and turn it back into bytes in here. selectFile puts the file
            // straight into the <input type="file">, no Windows file dialog involved
            cy.get("#folder-input").selectFile({
                contents: Cypress.Buffer.from(base64, "base64"),
                fileName,
                mimeType: "application/pdf",
            });
            cy.get("#folder-upload-button").click();
        });
    });

    // Laravel answers a form POST with a redirect (302). A 4xx/5xx means the
    // upload failed: then stop here with a clear message instead of later on
    // a wrong file size.
    cy.wait("@uploadFolder").its("response.statusCode").should("be.oneOf", [200, 302]);
});

// Clicks "Leverdata synchroniseren" on the tenant edit page, so the
// customers get new delivery dates.
Cypress.Commands.add("syncDeliveryDates", () => {
    cy.adminLogin();

    // Same reason as uploadFolder: wait until the server has really synced
    cy.intercept("POST", `${tenant.adminUrl}/admin/**`).as("syncDeliveryDates");

    cy.origin(tenant.adminUrl, { args: { id: tenant.id } }, ({ id }) => {
        cy.visit(`/admin/tenants/${id}/edit`);
        // The button has no id. Class AND text together: the class alone would
        // also match any other admin action button that gets added later.
        cy.contains(".admin-action-button", "Leverdata synchroniseren").click();
    });

    cy.wait("@syncDeliveryDates").its("response.statusCode").should("be.oneOf", [200, 302]);
});

// Sets the "CC e-mail" for orders on the tenant edit page and saves it.
// An empty string "" empties the field.
Cypress.Commands.add("setOrderCcEmail", (email) => {
    cy.adminLogin();

    cy.origin(tenant.adminUrl, { args: { id: tenant.id, email } }, ({ id, email }) => {
        cy.visit(`/admin/tenants/${id}/edit`);

        cy.get("#order_cc_email-input").then(($input) => {
            // Already the desired address (or already empty): nothing to save
            if ($input.val() === email) {
                cy.log("CC e-mail is already set, nothing to save");
                return;
            }

            cy.get("#order_cc_email-input").clear();
            if (email) {
                cy.get("#order_cc_email-input").type(email, { delay: 0 });
            }
            cy.get("#order-settings-save").click();

            // Reload and check that the server really saved it
            cy.visit(`/admin/tenants/${id}/edit`);
            cy.get("#order_cc_email-input").should("have.value", email);
        });
    });
});

// ---------- Order status ----------
Cypress.Commands.add("visitOrderStatus", (user) => {
    cy.login(user);
    cy.visit("/order/status");
});

// ---------- Mail (Mailpit) ----------

// Laravel sends all mail to Mailpit, which catches it instead of delivering it.
// We read Mailpit through its HTTP API. cy.request is not bound to an origin,
// so no cy.origin() is needed here.

// Waits until Mailpit has a mail for this address and yields the full message
// (Subject, From, To, Cc, Text, HTML, ...).
// cy.request does NOT retry like cy.get does, and Laravel may send the mail
// via the queue (a bit later). So we ask again ourselves, every second.
// containing: optional text the mail must contain (subject or body), e.g. the
// order number. Use it for a FIXED address that already has old mails in
// Mailpit: otherwise an old mail would be found straight away.
Cypress.Commands.add("waitForMail", (address, { tries = 15, containing } = {}) => {
    // addressed: searches To, Cc AND Bcc, so it works whether the app
    // sends the address as a CC or as a separate mail
    let query = `addressed:"${address}"`;
    if (containing) {
        query += ` "${containing}"`;
    }

    const search = (triesLeft) => {
        cy.request({
            url: `${tenant.mailpitUrl}/api/v1/search`,
            qs: { query },
            log: false,
        }).then(({ body }) => {
            if (body.messages.length) {
                // The search result is only a summary: fetch the whole message
                cy.request(`${tenant.mailpitUrl}/api/v1/message/${body.messages[0].ID}`)
                    .its("body");
                return;
            }
            if (triesLeft <= 1) {
                throw new Error(`No mail for ${address}${containing ? ` containing "${containing}"` : ""} in Mailpit (is the queue worker running?)`);
            }
            cy.wait(1000, { log: false });
            search(triesLeft - 1);
        });
    };
    search(tries);
});
