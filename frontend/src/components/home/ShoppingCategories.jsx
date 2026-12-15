
import { useNavigate } from "react-router-dom";
import "./ShoppingCategories.css";

const categories = [
    {
        id: 1,
        name: "Ethnic Wear",
        image: "/categories/ethnicwear.webp",
        categoryId: "women-ethnic"
    },
    {
        id: 2,
        name: "Western Dresses",
        image: "/categories/westerwear.webp",
        categoryId: "women-western"
    },
    {
        id: 3,
        name: "Menswear",
        image: "/categories/menswear.webp",
        categoryId: "men"
    },
    {
        id: 4,
        name: "Footwear",
        image: "/categories/footwear.webp"
    },
    {
        id: 5,
        name: "Home Decor",
        image: "/categories/homedecor.webp",
        categoryId: "home-kitchen"
    },
    {
        id: 6,
        name: "Beauty",
        image: "/categories/beauty.webp",
        categoryId: "beauty"
    },
    {
        id: 7,
        name: "Accessories",
        image: "/categories/accessories.webp",
        categoryId: "accessories"
    },
    {
        id: 8,
        name: "Grocery",
        image: "/categories/grocery.webp"
    }
];

function createSlug(name) {
    return name
        .toLowerCase()
        .trim()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

function ShoppingCategories() {

    const navigate = useNavigate();

    const handleCategoryClick = (category) => {

        const slug = createSlug(category.name);

        if (category.categoryId) {
            navigate(`/${slug}/pl/${category.categoryId}`);
        } else {
            navigate(`/search?search=${encodeURIComponent(category.name)}`);
        }
    };

    return (
        <div className="shopping-categories-wrapper">

            <div className="shopping-categories">

                {categories.map((category) => (

                    <div
                        className="shopping-category"
                        key={category.id}
                        onClick={() => handleCategoryClick(category)}
                        style={{ cursor: "pointer" }}
                    >
                        <img
                            src={category.image}
                            alt={category.name}
                        />

                        <p>{category.name}</p>

                    </div>

                ))}

            </div>

        </div>
    );
}

export default ShoppingCategories;
