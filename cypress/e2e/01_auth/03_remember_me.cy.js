// No cy.login() here: that reuses a cached session (cy.session), so the form
// and the remember me checkbox would never really be used.
// Every test logs in for real, so keep this spec small (login throttle 429).
describe("Remember me", () => {
    const isRememberCookie = (cookie) => cookie.name.startsWith("remember_web_");

    const loginWithForm = (remember) => {
        cy.env(["userOne"], { log: false }).then(({ userOne }) => {
            const { client, username, password } = userOne;
            cy.submitLoginForm(client, username, password, { remember });
        });
        cy.location("pathname").should("not.eq", "/login");
    };

    // Simulates closing the browser: every cookie except the remember cookie is removed,
    // just like a browser throws away its session cookies.
    const endSession = () => {
        cy.getCookies().then((cookies) => {
            cookies
                .filter((cookie) => !isRememberCookie(cookie))
                .forEach((cookie) => cy.clearCookie(cookie.name));
        });
    };

    it("User stays logged in after the session ends when remember me is checked", () => {
        loginWithForm(true);
        cy.getCookies().then((cookies) => {
            expect(cookies.find(isRememberCookie), "remember cookie").to.exist;
        });

        endSession();
        cy.visit("/order");
        cy.location("pathname").should("eq", "/order");
    });

    it("User is logged out after the session ends when remember me is not checked", () => {
        loginWithForm(false);
        cy.getCookies().then((cookies) => {
            expect(cookies.find(isRememberCookie), "remember cookie").to.be.undefined;
        });

        endSession();
        cy.visit("/order");
        cy.shouldBeOnLoginPage();
    });
});
