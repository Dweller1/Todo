import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchBar } from "../SearchBar";

describe("SearchBar", () => {
  const mockOnSearch = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render search input with placeholder", () => {
    render(<SearchBar onSearch={mockOnSearch} />);

    const searchInput = screen.getByPlaceholderText(/search tasks/i);
    expect(searchInput).toBeInTheDocument();
    expect(searchInput).toHaveAttribute("type", "text");
  });

  it("should call onSearch when user types in search input", async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={mockOnSearch} />);

    const searchInput = screen.getByPlaceholderText(/search tasks/i);
    await user.type(searchInput, "test search");

    expect(mockOnSearch).toHaveBeenCalledWith("test search");
  });

  it("should call onSearch with empty string when input is cleared", async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={mockOnSearch} />);

    const searchInput = screen.getByPlaceholderText(/search tasks/i);
    await user.type(searchInput, "test");
    await user.clear(searchInput);

    expect(mockOnSearch).toHaveBeenLastCalledWith("");
  });

  it("should have proper accessibility attributes", () => {
    render(<SearchBar onSearch={mockOnSearch} />);

    const searchInput = screen.getByPlaceholderText(/search tasks/i);
    expect(searchInput).toHaveAttribute("aria-label", "Search tasks");
  });
});
