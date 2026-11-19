/** Carregamento da página do veículo (evita exibir o esqueleto da listagem). */
export default function Loading() {
  return (
    <div className="vdp" aria-busy="true" aria-label="Carregando veículo">
      <div className="container">
        <div className="vdp-grid">
          <div className="vdp-gallery">
            <div className="skeleton" style={{ aspectRatio: '4 / 3' }} />
          </div>
          <div className="vdp-aside">
            <div className="skeleton" style={{ height: 360 }} />
          </div>
        </div>
      </div>
    </div>
  );
}
