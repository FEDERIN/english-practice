export default function SearchInput({ value, onChange, placeholder, ariaLabel, id }) {
  return (
    <input
      type="search"
      className="search-input"
      id={id}
      placeholder={placeholder || 'Search...'}
      aria-label={ariaLabel || placeholder || 'Search'}
      value={value}
      onChange={onChange}
    />
  )
}