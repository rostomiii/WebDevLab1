import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Services from "../src/services.jsx";

describe("Services page", () => {
  const html = renderToStaticMarkup(<Services />);

  it("identifies the page with its main heading", () => {
    expect(html).toContain("<h1>My Services</h1>");
  });

  it("presents the three service categories in reading order", () => {
    const headings = Array.from(html.matchAll(/<h2>(.*?)<\/h2>/g), match => match[1]);
    expect(headings).toEqual(["Web Development", "Software Development", "Database Development"]);
  });
});
