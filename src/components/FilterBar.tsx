import { families } from "../data";

export function FilterBar({
  filter,
  onFilter,
}: {
  filter: string;
  onFilter: (filter: string) => void;
}) {
  const options = [{ id: "all", label: "All" }, ...families.map((family) => ({ id: family.id, label: family.label }))];
  return (
    <div className="filter-bar" role="group" aria-label="Family filter">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className={filter === option.id ? "filter on" : "filter"}
          aria-pressed={filter === option.id}
          onClick={() => onFilter(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
