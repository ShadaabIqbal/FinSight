function PagePlaceholder({ title, description, plannedItems }) {
  return (
    <section className="placeholder-page" aria-labelledby="page-title">
      <div className="placeholder-card">
        <p className="section-eyebrow">Coming next</p>
        <h2 id="page-title">{title}</h2>
        <p className="placeholder-description">{description}</p>

        <ul className="planned-items">
          {plannedItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default PagePlaceholder;
