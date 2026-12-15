
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    BadgeCheck,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

import "./OriginalBrands.css";


const brandCategories = [
    {
        name: "Personal Care",
        image: "/original-brands/personal-care.webp",
        subcategories: [
            "Face Wash",
            "Shampoo",
            "Conditioner",
            "Moisturizers",
            "Sunscreen",
            "Hair Oil",
            "Hair Styling",
            "Serums"
        ]
    },
    {
        name: "Electronics",
        image: "/original-brands/electronics.webp",
        subcategories: ["Electronics"]
    },
    {
        name: "Makeup",
        image: "/original-brands/makeup.webp",
        subcategories: [
            "Lipstick",
            "Nail Polish",
            "Face Makeup",
            "Eye Makeup"
        ]
    },
    {
        name: "Men Perfume",
        image: "/original-brands/men-perfume.webp",
        subcategories: ["Men Perfume"]
    },
    {
        name: "Bags",
        image: "/original-brands/bags.webp",
        subcategories: [
            "Handbags",
            "Sling Bags",
            "Backpacks",
            "Clutches"
        ]
    },
    {
        name: "Footwear",
        image: "/original-brands/footwear2.webp",
        subcategories: [
            "Sports Shoes",
            "Flats",
            "Heels",
            "Sandals",
            "Slippers"
        ]
    },
    {
        name: "Books",
        image: "/original-brands/books.webp",
        subcategories: ["Books"]
    }
];


function OriginalBrands() {
    const slideRef = useRef(null);
    const navigate = useNavigate();

    const [showLeft, setShowLeft] = useState(false);
    const [showRight, setShowRight] = useState(true);

    const updateArrows = () => {
        const slider = slideRef.current;

        if (slider) {
            setShowLeft(slider.scrollLeft > 1);

            setShowRight(
                slider.scrollLeft + slider.clientWidth <
                slider.scrollWidth - 1
            );
        }
    };

    const scroll = (direction) => {
        const slider = slideRef.current;

        if (slider) {
            const card = slider.querySelector(".brand-card");

            if (!card) return;

            const gap = 20;
            const scrollAmount = card.offsetWidth + gap;

            slider.scrollBy({
                left: direction === "right"
                    ? scrollAmount
                    : -scrollAmount,
                behavior: "smooth"
            });
        }
    };

    const handleBrandClick = (category) => {
    const params = new URLSearchParams();

    params.set("subcategories", category.subcategories.join("|"));
    params.set("brand", category.name);

    navigate(`/search?${params.toString()}`);
};

    return (
        <section className="original-brands">

            <div className="original-brands-header">
                <h2>
                    Original Brands
                    <BadgeCheck
                        className="verified-icon"
                        size={30}
                        fill="#6725f5"
                    />
                </h2>

                <a
                    href="/search?search=original%20brands"
                    className="view-all"
                >
                    VIEW ALL <ChevronRight size={20} />
                </a>
            </div>

            <div className="brands-slider-wrapper">

                {showLeft && (
                    <button
                        className="brand-arrow left-arrow"
                        onClick={() => scroll("left")}
                    >
                        <ChevronLeft size={22} />
                    </button>
                )}

                <div
                    className="brands-slider"
                    ref={slideRef}
                    onScroll={updateArrows}
                >
                    {brandCategories.map((category) => (
                        <div
                            className="brand-card"
                            key={category.name}
                            onClick={() => handleBrandClick(category)}
                            style={{ cursor: "pointer" }}
                        >
                            <img
                                src={category.image}
                                alt={category.name}
                            />
                        </div>
                    ))}
                </div>

                {showRight && (
                    <button
                        className="brand-arrow right-arrow"
                        onClick={() => scroll("right")}
                    >
                        <ChevronRight size={22} />
                    </button>
                )}

            </div>
        </section>
    );
}

export default OriginalBrands;
