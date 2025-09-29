import React from "react";
import { render, screen } from "@testing-library/react";
import { Header } from "../Header";

describe("Header", () => {
  it('should render centered "To-Do" header', () => {
    render(<Header />);

    const header = screen.getByRole("heading", { name: /to-do/i });
    expect(header).toBeInTheDocument();
    expect(header).toHaveTextContent("To-Do");
  });

  it("should have proper styling for centering", () => {
    render(<Header />);

    const header = screen.getByRole("heading", { name: /to-do/i });
    expect(header).toHaveClass("header");
  });
});
