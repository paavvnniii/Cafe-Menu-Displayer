import AdminLogin from "./AdminLogin";
import { supabase } from "./supabase";
import AdminDashboard from "./AdminDashboard";

import { useEffect, useState } from "react";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const WHATSAPP = "918178835010";

const sampleMenu = [
  {
    id: 1,
    name: "Cappuccino",
    category: "Coffee",
    price: 120,
    description: "Fresh espresso with silky steamed milk.",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700",
  },
  {
    id: 2,
    name: "Cold Coffee",
    category: "Coffee",
    price: 150,
    description: "Chilled, creamy and perfectly refreshing.",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700",
  },
  {
    id: 3,
    name: "Veg Burger",
    category: "Food",
    price: 130,
    description: "A delicious burger packed with fresh veggies.",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700",
  },
  {
    id: 4,
    name: "Chocolate Brownie",
    category: "Desserts",
    price: 100,
    description: "Rich, fudgy chocolate goodness.",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700",
  },
];

const ADMIN_UID = "7b2687f1-7cc3-48ad-b0f5-44a399e7a92b";

function App() {
  const [menu, setMenu] = useState(sampleMenu);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);


const [user, setUser] = useState(null);
const [authLoading, setAuthLoading] = useState(true);

const isAdminRoute = window.location.pathname === "/admin";

useEffect(() => {
  supabase.auth.getSession().then(({ data }) => {
    setUser(data.session?.user ?? null);
    setAuthLoading(false);
  });

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    setUser(session?.user ?? null);
    setAuthLoading(false);
  });

  return () => subscription.unsubscribe();
}, []);


  useEffect(() => {
    fetch(`${API_URL}/menu`)
      .then((response) => {
        if (!response.ok) throw new Error("API unavailable");
        return response.json();
      })
      .then((data) => {
        setMenu(
          data.map((item) => ({
            ...item,
           image: item.image || null,
          }))
        );
      })
      .catch(() => {
        console.log("Using sample menu data");
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    "All",
    ...new Set(menu.map((item) => item.category)),
  ];

  const filteredMenu =
    category === "All"
      ? menu
      : menu.filter((item) => item.category === category);

  const whatsappLink = (message) =>
    `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

  
if (isAdminRoute) {
  if (authLoading) {
    return <p>Checking admin login...</p>;
  }

  if (!user) {
    return <AdminLogin onLogin={setUser} />;
  }

  if (user.id !== ADMIN_UID) {
  return <p>Access denied. This account is not an admin.</p>;
}

  return (
  <div>
    <div style={{ textAlign: "right", padding: "15px" }}>
      <span>Welcome, {user.email}</span>
      <button
        onClick={async () => {
          await supabase.auth.signOut();
          setUser(null);
        }}
      >
        Logout
      </button>
    </div>

    <AdminDashboard />
  </div>
);
}

return (
    <div className="website">


      {/* Navigation */}
      <nav className="navbar">
        <a href="#home" className="logo">
          JACK <span>n</span> GRILL
          <small>CAFE & KITCHEN</small>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#menu">Our Menu</a>
          <a href="#about">About Us</a>
          <a href="#contact">Contact</a>
        </div>

        <a
          className="nav-button"
          href={whatsappLink("Hello JACK n GRILL! I'd like to enquire about your menu.")}
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp Us ↗
        </a>
      </nav>

      {/* Hero */}
      <section className="hero" id="home">
        <div className="hero-content">
          <p className="eyebrow">WELCOME TO JACK N GRILL</p>

          <h1>
            Good food.
            <br />
            <span>Great mood.</span>
          </h1>

          <p className="hero-description">
            Your cozy corner for delicious bites, refreshing
            drinks and moments worth sharing.
          </p>

          <div className="hero-buttons">
            <a href="#menu" className="primary-button">
              Explore Our Menu →
            </a>

            <a
              href={whatsappLink("Hello! I'd like to know more about JACK n GRILL.")}
              target="_blank"
              rel="noreferrer"
              className="secondary-button"
            >
              Enquire on WhatsApp
            </a>
          </div>

          <p className="hero-note">
            ☕ Freshly made · Served with love
          </p>
        </div>
      </section>

      {/* Highlights */}
      <section className="highlights">
        <div>
          <span>☕</span>
          <h3>Freshly Brewed</h3>
          <p>Made fresh, every time.</p>
        </div>

        <div>
          <span>🍔</span>
          <h3>Delicious Food</h3>
          <p>Good food for good moods.</p>
        </div>

        <div>
          <span>❤️</span>
          <h3>Made with Love</h3>
          <p>Every bite feels special.</p>
        </div>
      </section>

      {/* Menu */}
      <section className="menu-section" id="menu">
        <div className="section-heading">
          <p className="eyebrow">TASTY THINGS AHEAD</p>
          <h2>Explore Our <span>Menu</span></h2>
          <p>
            From your favourite coffee to delicious treats,
            find something you'll love.
          </p>
        </div>

        <div className="categories">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={category === item ? "active" : ""}
            >
              {item}
            </button>
          ))}
        </div>

        {loading && <p className="loading">Loading our menu...</p>}

        <div className="menu-grid">
          {filteredMenu.map((item) => (
            <article className="menu-card" key={item.id}>
              <div className="menu-image">
                {item.image ? (
  <img src={item.image} alt={item.name} />
) : (
  <div className="menu-image-placeholder">
    <span>🍽️</span>
    <p>JACK n GRILL</p>
  </div>
)}
                <span className="food-category">
                  {item.category}
                </span>
              </div>

              <div className="menu-info">
                <div className="menu-title">
                  <h3>{item.name}</h3>
                  <strong>₹{item.price}</strong>
                </div>

                <p>{item.description}</p>

                <a
                  href={whatsappLink(
                    `Hello JACK n GRILL! I am enquiring about ${item.name} priced at ₹${item.price}. Please share more details.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="menu-enquiry"
                >
                  Enquire on WhatsApp ↗
                </a>
              </div>
            </article>
          ))}
        </div>

        {filteredMenu.length === 0 && (
          <p className="loading">No items in this category yet.</p>
        )}
      </section>

      {/* About */}
      <section className="about-section" id="about">
        <div className="about-image">
          <img
            src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=1000"
            alt="Cozy cafe interior"
          />
        </div>

        <div className="about-content">
          <p className="eyebrow">A LITTLE ABOUT US</p>
          <h2>More than a cafe, <span>it's a feeling.</span></h2>
          <p>
            At JACK n GRILL, we believe great food brings people
            together. Whether you're catching up with friends,
            taking a coffee break or simply craving something
            delicious, there's always a place for you here.
          </p>
          <a href="#contact" className="primary-button">
            Find Us →
          </a>
        </div>
      </section>

      {/* Contact */}
      <section className="contact-section" id="contact">
        <p className="eyebrow">COME SAY HELLO</p>
        <h2>Let's make your day <span>delicious.</span></h2>
        <p>
          Have a question about our menu? We'd love to hear from you.
        </p>

        <a
          className="primary-button"
          href={whatsappLink("Hello JACK n GRILL! I have an enquiry.")}
          target="_blank"
          rel="noreferrer"
        >
          Chat with us on WhatsApp ↗
        </a>

        <div className="contact-details">
          <div>
            <h3>Visit Us</h3>
            <p>
              Shop No. 2, Kartikey Apartment, 6/83,
              Near DAV School, Sector 2, Rajender Nagar.
            </p>
          </div>

          <div>
            <h3>WhatsApp</h3>
            <p>+91 8178835010</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <a href="#home" className="logo">
          JACK <span>n</span> GRILL
          <small>CAFE & KITCHEN</small>
        </a>

        <p>Good food. Great mood. Made with ❤️</p>
        <p>© {new Date().getFullYear()} JACK n GRILL. All rights reserved.</p>
      </footer>

      {/* Floating WhatsApp */}
      <a
        href={whatsappLink("Hello JACK n GRILL!")}
        target="_blank"
        rel="noreferrer"
        className="floating-whatsapp"
        aria-label="Contact us on WhatsApp"
      >
        ☎ WhatsApp
      </a>

    </div>
  );
}

export default App;
