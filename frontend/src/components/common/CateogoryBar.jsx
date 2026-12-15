
import { useNavigate } from "react-router-dom";

// Category and subcategory data
const categories = [
    {
        name: "Women Ethnic",
        id: "women-ethnic",
        groups: [
            {
                title: "Ethnic Wear",
                items: ["Sarees", "Kurtis", "Kurta Sets", "Dress Materials", "Lehengas"]
            },
            {
                title: "Bottomwear",
                items: ["Leggings", "Palazzos", "Salwars", "Skirts"]
            },
            {
                title: "Ethnic Accessories",
                items: ["Dupattas", "Blouses", "Jewellery"]
            }
        ]
    },
    {
        name: "Women Western",
        id: "women-western",
        groups: [
            {
                title: "Topwear",
                items: ["All Topwear", "Tops & Tunics", "Dresses", "T-shirts", "Gowns", "Shirts", "Jumpsuits", "New Trends"]
            },
            {
                title: "Bottom Wear",
                items: ["All Bottomwear", "Jeans & Jeggings", "Palazzo Pants", "Trousers & Pants", "Leggings", "Shorts & Skirts"]
            },
            {
                title: "Winterwear",
                items: ["Jackets", "Sweatshirts", "Sweaters", "Capes, Shrug & Ponchos", "Coats", "Blazers & Waistcoats"]
            },
            {
                title: "Plus Size",
                items: ["Plus Size Dresses & Gowns", "Plus Size Tops & Tees", "Plus Size Bottomwear"]
            }
        ]
    },
    {
        name: "Men",
        id: "men",
        groups: [
            {
                title: "Topwear",
                items: ["T-shirts", "Shirts", "Polos", "Kurtas"]
            },
            {
                title: "Bottomwear",
                items: ["Jeans", "Trousers", "Track Pants", "Shorts"]
            },
            {
                title: "Winterwear",
                items: ["Jackets", "Sweatshirts", "Sweaters"]
            }
        ]
    },
    {
        name: "Kids",
        id: "kids",
        groups: [
            {
                title: "Boys",
                items: ["T-shirts", "Shirts", "Jeans", "Shorts"]
            },
            {
                title: "Girls",
                items: ["Dresses", "Tops", "Leggings", "Ethnic Wear"]
            },
            {
                title: "Baby",
                items: ["Baby Clothing", "Baby Care", "Accessories"]
            }
        ]
    },
    {
        name: "Home & Kitchen",
        id: "home-kitchen",
        groups: [
            {
                title: "Home Decor",
                items: ["Wall Decor", "Decorative Items", "Clocks", "Lights"]
            },
            {
                title: "Kitchen",
                items: ["Cookware", "Storage", "Kitchen Tools", "Dinnerware"]
            },
            {
                title: "Home Furnishing",
                items: ["Bedsheets", "Curtains", "Pillow Covers", "Carpets"]
            }
        ]
    },
    {
        name: "Beauty",
        id: "beauty",
        groups: [
            {
                title: "Makeup",
                items: ["Lipstick", "Face Makeup", "Eye Makeup", "Nail Polish"]
            },
            {
                title: "Skincare",
                items: ["Face Wash", "Moisturizers", "Sunscreen", "Serums"]
            },
            {
                title: "Hair Care",
                items: ["Shampoo", "Conditioner", "Hair Oil", "Hair Styling"]
            }
        ]
    },
    {
        name: "Accessories",
        id: "accessories",
        groups: [
            {
                title: "Fashion Accessories",
                items: ["Watches", "Sunglasses", "Belts", "Wallets"]
            },
            {
                title: "Jewellery",
                items: ["Earrings", "Necklaces", "Bracelets", "Rings"]
            },
            {
                title: "Bags",
                items: ["Handbags", "Backpacks", "Sling Bags", "Clutches"]
            }
        ]
    }
];

// Convert a category name into a URL-friendly slug
function createSlug(name) {
    return name
        .toLowerCase()
        .trim()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

function CategoryBar() {

    const navigate = useNavigate();

    // Navigate to a category or subcategory listing
    const handleCategoryClick = (name, id) => {

        const slug = createSlug(name);

        navigate(`/${slug}/pl/${id}`);

    };

    return (
        <nav className="category-bar">

            {categories.map((category) => (

                <div className="category-item" key={category.id}>

                    <button
                        className="category-button"
                        onClick={() => handleCategoryClick(category.name, category.id)}
                    >
                        {category.name}
                    </button>

                    <div className="category-dropdown">

                        {category.groups.map((group) => (

                            <div className="category-dropdown-column" key={group.title}>

                                <h3>{group.title}</h3>

                                {group.items.map((item) => (

                                    <button
                                        className="subcategory-link"
                                        key={item}
                                        onClick={() =>
                                            handleCategoryClick(
                                                item,
                                                `${category.id}-${createSlug(item)}`
                                            )
                                        }
                                    >
                                        {item}
                                    </button>

                                ))}

                            </div>

                        ))}

                    </div>

                </div>

            ))}

        </nav>
    );
}

export default CategoryBar;
