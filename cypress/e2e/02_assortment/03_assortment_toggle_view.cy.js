const option = (name) => cy.get(`#layout-option-${name}`);

const shouldBeActive = (active, inactive) => {
    option(active).should('have.class', 'assortment__layout-option--active');
    option(inactive).should('not.have.class', 'assortment__layout-option--active');
};

describe('Switch between product layouts', () => {
    beforeEach(() => {
        cy.login();
        cy.visit('/');
    })

    it('Toggle between card and tile layout', () => {
        option('card').click();
        shouldBeActive('card', 'tile');

        option('tile').click();
        shouldBeActive('tile', 'card');
    })
})