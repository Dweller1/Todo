import React, { useState, useEffect } from "react";
import "./SearchBar.css";

interface SearchBarProps {
  onSearch: (query: string) => void;
  isSearching?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  isSearching = false,
}) => {
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    onSearch(searchQuery);
  }, [searchQuery, onSearch]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder={isSearching ? "Searching..." : "Search tasks..."}
        value={searchQuery}
        onChange={handleInputChange}
        aria-label="Search tasks"
        className={`search-input ${isSearching ? "searching" : ""}`}
      />
      {isSearching && (
        <div className="search-indicator">
          <div className="search-spinner"></div>
        </div>
      )}
    </div>
  );
};
