export function EditorialGrid({ subtle = false }) {
  return (
    <div
      className={`editorial-grid ${subtle ? "editorial-grid--subtle" : ""}`}
      aria-hidden="true"
    >
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}
