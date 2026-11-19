export default function Loading() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>Estoque</h1>
          <p>Carregando veículos…</p>
        </div>
      </section>
      <section className="section section-light">
        <div className="container vehicle-grid" aria-busy="true" aria-label="Carregando">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 380 }} />
          ))}
        </div>
      </section>
    </>
  );
}
