export default function SearchInput({ value, onChange, placeholder, ariaLabel }) {
  return (
    <input
      type="search"
      className="verb-search"
      placeholder={placeholder || 'Search...'}
      aria-label={ariaLabel || placeholder || 'Search'}
      value={value}
      onChange={onChange}
    />
  )
}