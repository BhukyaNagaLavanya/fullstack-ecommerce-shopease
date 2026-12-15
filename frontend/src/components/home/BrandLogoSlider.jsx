import "./BrandLogoSlider.css"
const brands = [
  { name: "Bata", image: "/brands/bata.webp" },
  { name: "WOW", image: "/brands/wow.webp" },
  { name: "Mamaearth", image: "/brands/mamaearth.webp" },
  { name: "Wild Stone", image: "/brands/wildstone.webp" },
  { name: "Plum", image: "/brands/plum.webp" },
  { name: "Nivea", image: "/brands/nivea.webp" },
  { name: "Himalaya", image: "/brands/himalaya.webp" },
  { name: "Xiaomi", image: "/brands/xiaomi.webp" },
];
function BrandLogoSlider() {
    return(
         <section className="brand-logo-section">
             <div className="brand-logo-track">
        {[...brands,...brands].map((brand,index)=>(
       <div className="brand-logo-card" key={`${brand.name}-${index}`}>
           <img src={brand.image} alt={brand.name}/>
       </div>
        ))}
        </div>
        </section>
    );
}
export default BrandLogoSlider;