export function onlyActive<T extends { status: string }>(rows: T[]): T | null {
  const active = rows.filter((row) => row.status === "active");
  return active.length === 1 ? (active[0] ?? null) : null;
}
export function matchesCountry(
  choice: { region_id: string; country_id: string; language_id: string; city_id: string },
  country: { id: string; region_id: string; status: string },
  city: { id: string; country_id: string; status: string },
  language: { country_id: string; language_id: string; status: string },
) {
  return (
    country.status === "active" &&
    city.status === "active" &&
    language.status === "active" &&
    choice.country_id === country.id &&
    choice.region_id === country.region_id &&
    choice.city_id === city.id &&
    city.country_id === country.id &&
    language.country_id === country.id &&
    language.language_id === choice.language_id
  );
}
