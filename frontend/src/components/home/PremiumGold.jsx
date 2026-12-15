
import "./PremiumGold.css";

const goldCategories = [
  { name: "Lehengas", image: "/premium-gold/lehengas.webp" },
  { name: "Menwear", image: "/premium-gold/menwear.webp" },
  { name: "Sarees", image: "/premium-gold/sarees.webp" },
  { name: "Jewellery", image: "/premium-gold/jewellery.webp" },
];

function PremiumGold() {
  return (
    <section className="premium-gold">

      {/* Main Gold banner image */}
      <img
        className="premium-gold-banner"
        src="/premium-gold/premium-gold-banner.webp"
        alt="Premium Gold collection"
      />

      {/* Shop Now button */}
      <button className="gold-shop-btn">
        Shop Now
      </button>

      {/* Four category images */}
      <div className="gold-category-grid">
        {goldCategories.map((category) => (
          <div className="gold-category-card" key={category.name}>
            <img src={category.image} alt={category.name} />
          </div>
        ))}
      </div>

    </section>
  );
}

export default PremiumGold;
