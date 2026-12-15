import "./HeroBanner.css";

function HeroBanner() {
  return (
    <section className="hero-banner">

      <div className="hero-models">
        <img src="/hero-models.png" alt="Fashion models" />
      </div>

      <div className="hero-qr">
        <p>Upto <span>35% OFF</span> on your first order</p>
        <p>*Only on App</p>
        <img src="/app-qr.png" alt="QR Code" />
        <p>Scan now to install</p>
      </div>

      <div className="hero-promotion">
        <h1>Smart Shopping</h1>
        <h1>Trusted by Millions</h1>
        <button>Shop Now</button>
      </div>

    </section>
  );
}

export default HeroBanner;
