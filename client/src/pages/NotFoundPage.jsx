function NotFoundPage() {
  return (
    <section className="placeholder-page" aria-labelledby="not-found-title">
      <div className="placeholder-card">
        <p className="section-eyebrow">404</p>
        <h2 id="not-found-title">Page not found</h2>
        <p className="placeholder-description">
          The requested page does not exist. Use the sidebar navigation to
          return to the dashboard or transactions page.
        </p>
      </div>
    </section>
  );
}

export default NotFoundPage;
