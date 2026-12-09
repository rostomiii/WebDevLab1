describe("Public portfolio visit", () => {
  it("guides a visitor from Home to the résumé and services", () => {
    cy.visit("/");
    cy.contains("h1", "Rostom Lamadrid III").should("be.visible");
    cy.contains("a", "About Me").click();
    cy.location("pathname").should("equal", "/about");
    cy.contains("a", "View My Resume").then(link => {
      cy.request(link.prop("href")).its("headers.content-type").should("include", "application/pdf");
    });
    cy.get("nav").contains("a", "Services").click();
    cy.contains("h1", "My Services").should("be.visible");
    cy.contains("h2", "Web Development").should("be.visible");
    cy.screenshot("portfolio-visitor-journey");
  });
});
