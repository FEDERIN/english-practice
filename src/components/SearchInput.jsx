export default function SearchInput({ value, onChange, placeholder }) {
  return (
    <input
      type="search"
      className="verb-search"
      placeholder={placeholder || 'Search...'}
      value={value}
      onChange={onChange}
    />
  )
}