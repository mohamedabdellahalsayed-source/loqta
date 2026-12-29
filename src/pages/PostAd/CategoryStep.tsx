import { useState } from "react";
import type { ListingCategory } from "./listingConfig";

export function CategoryStep({
  value,
  categories,
  onSelect,
}: {
  value: string;
  categories: ListingCategory[];
  onSelect: (id: string) => void;
}) {
  return (
    <div className={`pa-tiles pa-tiles--count-${categories.length}`}>
      {categories.map((category) => (
        <button
          type="button"
          key={category.id}
          className="pa-tile"
          aria-pressed={value === category.id}
          onClick={() => onSelect(category.id)}
        >
          {category.icon ? (
            <i className={`fa-solid ${category.icon}`} aria-hidden="true" />
          ) : category.iconUrl ? (
            <img src={category.iconUrl} width={40} height={40} alt="" />
          ) : (
            <i className="fa-solid fa-briefcase" aria-hidden="true" />
          )}
          <strong>{category.name}</strong>
        </button>
      ))}
    </div>
  );
}

export function SubcategoryStep({
  items,
  value,
  onSelect,
}: {
  items: string[];
  value: string;
  onSelect: (subcategory: string) => void;
}) {
  const [search, setSearch] = useState("");
  const found = items.filter((subcategory) =>
    subcategory.includes(search.trim()),
  );

  return (
    <>
      <input
        className="pa-search"
        aria-label="ابحث عن تصنيف"
        placeholder="ابحث عن تصنيف"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <div className="pa-chips pa-subcategories">
        {found.map((subcategory) => (
          <button
            type="button"
            key={subcategory}
            className="pa-chip pa-subcategory"
            aria-pressed={value === subcategory}
            onClick={() => onSelect(subcategory)}
          >
            <span>{subcategory}</span>
            <i
              className={`fa-solid ${value === subcategory ? "fa-circle-check" : "fa-chevron-left"}`}
              aria-hidden="true"
            />
          </button>
        ))}
        {!found.length && <p>مفيش تصنيفات مطابقة.</p>}
      </div>
    </>
  );
}
