document.addEventListener("DOMContentLoaded", () => {
    const scrollNav = document.querySelector(".scroll-nav");
    const hero = document.querySelector(".hero");

    if (scrollNav) {
        const toggleNav = () => {
            const limit = hero ? hero.offsetHeight - 100 : 100;
            scrollNav.classList.toggle("active", window.scrollY > limit);
        };
        window.addEventListener("scroll", toggleNav, { passive: true });
        toggleNav();
    }

    const load = (key) => {
        try {
            const saved = JSON.parse(localStorage.getItem(key));
            return Array.isArray(saved) ? saved : [];
        } catch (error) {
            return [];
        }
    };

    const cart = load("khanKickCart");
    const wishlist = load("khanKickWishlist");

    const bagLinks = document.querySelectorAll(".nav-icons a:last-child, .scroll-icons a:last-child");
    const heartLinks = document.querySelectorAll(".nav-icons a:nth-last-child(2), .scroll-icons a:nth-last-child(2)");

    const style = document.createElement("style");
    style.textContent = `
        .icon-count{position:absolute;top:-8px;right:-10px;min-width:16px;height:16px;border-radius:8px;background:#7D5A36;color:#fff;font:700 9px/16px sans-serif;text-align:center}
        .product-image{position:relative}
        .wish-btn{position:absolute;top:10px;right:10px;z-index:1;width:36px;height:36px;border:0;border-radius:50%;background:#fff;color:#2B1D12;font-size:20px;cursor:pointer}
        .wish-btn.saved{color:#C0392B}
        .drawer-shade{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:2000}
        .drawer{position:fixed;top:0;right:0;width:min(360px,100%);height:100%;display:flex;flex-direction:column;padding:20px;background:#F4EBDD;color:#2B1D12;z-index:2001}
        .drawer[hidden],.drawer-shade[hidden]{display:none}
        .drawer-head,.drawer-row{display:flex;align-items:center;gap:12px}
        .drawer-head{justify-content:space-between;margin-bottom:16px}
        .drawer-list{flex:1;overflow-y:auto}
        .drawer-row{padding:10px 0;border-bottom:1px solid #D9CCB8;font-size:13px}
        .drawer-row img{width:60px;height:60px;object-fit:contain;background:#fff;border-radius:8px}
        .drawer-info{flex:1}
        .drawer button:not(.wish-btn){border:0;border-radius:6px;padding:7px 10px;background:#E8DCCB;color:#2B1D12;cursor:pointer}
        .drawer-total{padding-top:14px;font-weight:700}
    `;
    document.head.appendChild(style);

    const make = (tag, className, text) => {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text) element.textContent = text;
        return element;
    };

    const shade = make("div", "drawer-shade");
    const drawer = make("aside", "drawer");
    const head = make("div", "drawer-head");
    const title = make("h3");
    const closeButton = make("button", "", "Close");
    const list = make("div", "drawer-list");
    const total = make("div", "drawer-total");
    head.append(title, closeButton);
    drawer.append(head, list, total);
    shade.hidden = true;
    drawer.hidden = true;
    document.body.append(shade, drawer);

    let openView = "";

    const readProduct = (card) => ({
        name: card.querySelector("h3").textContent.trim(),
        price: card.querySelector(".product-top strong").textContent.trim(),
        image: card.querySelector("img").getAttribute("src")
    });

    const setBadge = (links, count) => {
        links.forEach((link) => {
            let badge = link.querySelector(".icon-count");
            if (!badge) {
                badge = make("b", "icon-count");
                link.style.position = "relative";
                link.appendChild(badge);
            }
            badge.textContent = count;
            badge.hidden = count === 0;
        });
    };

    const renderDrawer = () => {
        if (!openView) return;
        const isCart = openView === "cart";
        const items = isCart ? cart : wishlist;
        title.textContent = isCart ? "Your Bag" : "Your Wishlist";
        list.replaceChildren();

        if (!items.length) {
            list.append(make("p", "", isCart ? "Your bag is empty." : "Your wishlist is empty."));
        }

        items.forEach((item, index) => {
            const row = make("div", "drawer-row");
            const image = make("img");
            image.src = item.image;
            image.alt = item.name;
            const info = make("div", "drawer-info");
            info.append(make("div", "", item.name), make("strong", "", item.price));
            row.append(image, info);

            if (!isCart) {
                const move = make("button", "", "Add to Bag");
                move.addEventListener("click", () => {
                    cart.push(item);
                    wishlist.splice(index, 1);
                    refresh();
                });
                row.append(move);
            }

            const remove = make("button", "", "✕");
            remove.setAttribute("aria-label", "Remove " + item.name);
            remove.addEventListener("click", () => {
                items.splice(index, 1);
                refresh();
            });
            row.append(remove);
            list.append(row);
        });

        const sum = cart.reduce((value, item) => value + (parseFloat(item.price.replace(/[^0-9.]/g, "")) || 0), 0);
        total.textContent = isCart ? "Total: $" + sum.toFixed(2) : "";
    };

    const refresh = () => {
        try {
            localStorage.setItem("khanKickCart", JSON.stringify(cart));
            localStorage.setItem("khanKickWishlist", JSON.stringify(wishlist));
        } catch (error) {}
        setBadge(bagLinks, cart.length);
        setBadge(heartLinks, wishlist.length);
        document.querySelectorAll(".product-card").forEach((card) => {
            const button = card.querySelector(".wish-btn");
            if (!button) return;
            const saved = wishlist.some((item) => item.image === readProduct(card).image);
            button.classList.toggle("saved", saved);
            button.textContent = saved ? "♥" : "♡";
            button.setAttribute("aria-pressed", saved);
        });
        renderDrawer();
    };

    const showDrawer = (view) => {
        openView = view;
        shade.hidden = false;
        drawer.hidden = false;
        renderDrawer();
    };

    const hideDrawer = () => {
        openView = "";
        shade.hidden = true;
        drawer.hidden = true;
    };

    [[bagLinks, "cart"], [heartLinks, "wishlist"]].forEach(([links, view]) => {
        links.forEach((link) => {
            link.addEventListener("click", (event) => {
                event.preventDefault();
                showDrawer(view);
            });
        });
    });

    closeButton.addEventListener("click", hideDrawer);
    shade.addEventListener("click", hideDrawer);
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") hideDrawer();
    });

    const addToCart = (card) => {
        cart.push(readProduct(card));
        refresh();
    };

    document.querySelectorAll(".product-card").forEach((card) => {
        const button = make("button", "wish-btn", "♡");
        button.type = "button";
        button.setAttribute("aria-label", "Save to wishlist");
        button.addEventListener("click", () => {
            const product = readProduct(card);
            const index = wishlist.findIndex((item) => item.image === product.image);
            if (index === -1) wishlist.push(product);
            else wishlist.splice(index, 1);
            refresh();
        });
        card.querySelector(".product-image").appendChild(button);
    });

    document.querySelectorAll(".product-card").forEach((card) => {
        const cartButton = card.querySelector(".cart-btn");
        const buyButton = card.querySelector(".buy-btn");
        let timer;

        cartButton.addEventListener("click", () => {
            addToCart(card);
            cartButton.textContent = "Added ✓";
            clearTimeout(timer);
            timer = setTimeout(() => {
                cartButton.textContent = "Add to Cart";
            }, 1500);
        });

        buyButton.addEventListener("click", () => {
            addToCart(card);
            const name = card.querySelector("h3").textContent.trim();
            alert(`${name} is in your cart. Checkout is coming soon.`);
        });
    });

    document.querySelectorAll(".promo-card").forEach((card) => {
        card.addEventListener("click", (event) => {
            const target = document.querySelector("#collections");
            if (!target) return;
            event.preventDefault();
            target.scrollIntoView();
        });
    });

    refresh();
});

document.addEventListener("DOMContentLoaded", () => {
    const cards = document.querySelectorAll(".rec-card");

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.remove("rec-hidden");
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.15 });

        cards.forEach((card) => {
            card.classList.add("rec-hidden");
            observer.observe(card);
        });
    }

    cards.forEach((card) => {
        card.style.cursor = "pointer";
        card.addEventListener("click", (event) => {
            if (event.target.closest(".rec-btn")) return;
            card.querySelector(".rec-btn").click();
        });
    });
});

document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector(".cs-form");
    if (!form) return;

    const quantity = form.elements.quantity;
    const file = form.elements.reference;
    const ownSize = form.elements.customSize;
    const fileLabel = form.querySelector(".cs-upload span");
    const message = form.querySelector(".cs-message");
    const submit = form.querySelector(".cs-submit");
    const done = form.querySelector(".cs-done");
    const defaultLabel = fileLabel.textContent;

    const clamp = (value) => Math.min(10, Math.max(1, Math.round(value) || 1));

    const syncChoices = () => {
        const custom = form.elements.size.value === "custom";
        ownSize.hidden = !custom;
        ownSize.disabled = !custom;
        ownSize.required = custom;

        ["main", "sole", "laces"].forEach((part) => {
            form.elements[part + "Custom"].classList.toggle("show", form.elements[part].value === "custom");
        });
    };

    form.querySelectorAll("[data-step]").forEach((button) => {
        button.addEventListener("click", () => {
            quantity.value = clamp(Number(quantity.value) + Number(button.dataset.step));
        });
    });

    quantity.addEventListener("change", () => {
        quantity.value = clamp(Number(quantity.value));
    });

    file.addEventListener("change", () => {
        const chosen = file.files[0];
        if (chosen && chosen.size > 5 * 1024 * 1024) {
            file.value = "";
            fileLabel.textContent = "Image must be under 5 MB";
            return;
        }
        fileLabel.textContent = chosen ? chosen.name : defaultLabel;
    });

    form.addEventListener("change", syncChoices);

    form.addEventListener("input", () => {
        message.textContent = "";
    });

    const showDone = (title, text) => {
        done.querySelector("h3").textContent = title;
        done.querySelector("p").textContent = text;
        done.hidden = false;
        done.scrollIntoView({ block: "nearest" });
    };

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const endpoint = form.dataset.endpoint;

        if (!endpoint) {
            showDone("Form Completed", "Your details are filled in correctly. Online ordering is not connected yet, so the order has not been sent.");
            return;
        }

        submit.disabled = true;
        try {
            const response = await fetch(endpoint, {
                method: "POST",
                body: new FormData(form),
                headers: { Accept: "application/json" }
            });
            if (!response.ok) throw new Error("Request failed");
            form.reset();
            fileLabel.textContent = defaultLabel;
            syncChoices();
            showDone("Order Received", "Thank you. We will contact you to confirm your custom pair.");
        } catch (error) {
            message.textContent = "Your order could not be sent. Please try again.";
        } finally {
            submit.disabled = false;
        }
    });

    form.querySelector(".cs-again").addEventListener("click", () => {
        done.hidden = true;
    });

    syncChoices();
});

document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector(".ft-form");
    const topButton = document.querySelector(".ft-top");
    const year = document.querySelector(".ft-year");

    if (year) year.textContent = new Date().getFullYear();

    if (topButton) {
        topButton.addEventListener("click", () => window.scrollTo({ top: 0 }));
    }

    if (!form) return;
    const message = form.querySelector(".ft-message");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const endpoint = form.dataset.endpoint;

        if (!endpoint) {
            form.reset();
            message.textContent = "✓ Subscribed successfully.";
            return;
        }

        try {
            const response = await fetch(endpoint, {
                method: "POST",
                body: new FormData(form),
                headers: { Accept: "application/json" }
            });
            if (!response.ok) throw new Error("Request failed");
            form.reset();
            message.textContent = "✓ Thank you for subscribing.";
        } catch (error) {
            message.textContent = "Could not subscribe. Please try again.";
        }
    });
});