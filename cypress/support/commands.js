
// ---------- Auth ----------

// Vult het loginformulier in en klikt op Inloggen (zonder sessie/caching)
Cypress.Commands.add("vulLoginIn", (client, username, password) => {
    cy.visit("/login");
    cy.get("#customer_number-input").type(client);
    cy.get("#username-input").should("be.enabled").type(username);
    cy.get("#password-input").should("be.enabled").type(password, { log: false });
    cy.get("#login-button").click();
});

Cypress.Commands.add("login", (gebruiker = "gebruikerEen") => {
    cy.env([gebruiker], { log: false }).then((env) => {
        if (!env[gebruiker]) {
            throw new Error(`Gebruiker "${gebruiker}" niet gevonden in cypress.env.json (let op hoofdletters).`);
        }
        const { client, username, password } = env[gebruiker];

        cy.session([client, username], () => {
            cy.vulLoginIn(client, username, password);
            cy.location("pathname").should("not.eq", "/login");
        }, {
            // Sessie hergebruiken over ALLE spec-files heen. Zonder dit logt elke
            // spec opnieuw in en blokkeert Laravel de login met 429 (throttle).
            cacheAcrossSpecs: true,
            // Check of de bewaarde sessie nog geldig is (bv. na de logout-test).
            // Faalt dit, dan logt Cypress automatisch opnieuw in.
            validate() {
                cy.request({ url: "/order", followRedirect: false })
                    .its("status")
                    .should("eq", 200);
            },
        });
    });
});

// Controleert dat de gebruiker (terug)gestuurd is naar de loginpagina
Cypress.Commands.add("opLoginPagina", () => {
    cy.location("pathname").should("eq", "/login");
    cy.get("#customer_number-input").should("be.visible");
});

// ---------- Algemeen ----------

// Controleert de HTTP-status van een URL zonder de pagina te openen
Cypress.Commands.add("verwachtStatus", (url, status) => {
    cy.request({ url, failOnStatusCode: false })
        .its("status")
        .should("eq", status);
});

// ---------- Assortiment / product ----------

// Zet een toggle (aria-checked) in de GEWENSTE stand: klikt alleen als dat nodig is.
// De toggles worden server-side in de sessie onthouden, dus een vorige test
// kan ze aan hebben laten staan.
Cypress.Commands.add("zetToggle", (selector, aan) => {
    cy.get(selector).invoke("attr", "aria-checked").then((huidig) => {
        if ((huidig === "true") !== aan) {
            cy.get(selector).click();
        }
    });
    cy.get(selector).should("have.attr", "aria-checked", String(aan));
});

Cypress.Commands.add("compleetAssortiment", (aan) => {
    cy.zetToggle("#complete-assortment-toggle", aan);
});

Cypress.Commands.add("gegroepeerd", (aan) => {
    cy.zetToggle("#grouped-toggle", aan);
});

// Inloggen, naar het assortiment en beide toggles UIT: vaste beginsituatie
Cypress.Commands.add("schoonAssortiment", (gebruiker) => {
    cy.login(gebruiker);
    cy.visit("/assortment");
    cy.compleetAssortiment(false);
    cy.gegroepeerd(false);
});

// Klikt op een product (fixture-object) en controleert dat de detailpagina opent
Cypress.Commands.add("openProductPagina", (product) => {
    cy.get(`#product-${product.code}-link`).should("be.visible").click();
    cy.url().should("include", product.detailUrl);
});

// Plaatst een bestelling met precies dit ene product
Cypress.Commands.add("plaatsBestellingMet", (product) => {
    cy.leegAlleOrderregels();
    cy.voegAanbiedingToe(product);

    cy.intercept("POST", "/order/place").as("plaatsOrder");
    cy.get("#place-order-button").click();
    cy.wait("@plaatsOrder").its("response.statusCode").should("eq", 302);
});

// ---------- Order ----------

// Verwijdert alle orderregels één voor één, tot er niks meer staat.
// Hier blijft [data-order-line]: we zoeken ALLE regels, niet één product,
// dus een vast id kan hier niet.
const verwijderAlleOrderregels = () => {
    cy.get("body").then(($body) => {
        const regels = $body.find("[data-order-line]");
        if (!regels.length) return;

        cy.wrap(regels.first()).find("[data-order-line-delete]").click();
        cy.get("[data-order-line]").should("have.length", regels.length - 1);
        verwijderAlleOrderregels();
    });
};

// Inloggen, naar /order en alle orderregels leegmaken
Cypress.Commands.add("leegAlleOrderregels", () => {
    cy.login();
    cy.visit("/order");
    cy.get("#order-lines-panel").should("be.visible");

    verwijderAlleOrderregels();
    cy.get("[data-order-line]").should("not.exist");
});

// Voegt het product 1x toe via het aanbiedingenblok
Cypress.Commands.add("voegAanbiedingToe", (product) => {
    cy.get(`#special-offer-${product.code}-amount-increase`).click();
    cy.get(`#order-line-${product.code}`).should("be.visible");
});

// ---------- Orderstatus ----------
Cypress.Commands.add("Orderstatus", (gebruiker) => {
    cy.login(gebruiker);
    cy.visit("/order/status");
});