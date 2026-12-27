import {Search} from "lucide-react";

/** A search box with its icon inside; the placeholder stays the box's name. */

type Props = {placeholder: string; value: string; onChange: (value: string) => void};

export const SearchInput = ({placeholder, value, onChange}: Props) => (
  <div className="search-field">
    <Search size={14} aria-hidden="true" />
    <input type="search" placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} />
  </div>
);
