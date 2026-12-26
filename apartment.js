const features = {
  search: true,
  menu: true,
  addProperty: true,
  contactLinks: true,
  footerYear: true,
  sort: false,
  hearts: false,
  backToTop: false
};

function byId(idName) { return document.getElementById(idName); }
function queryAll(selector) { return document.querySelectorAll(selector); }

const grid = document.querySelector(".container-wrapper");
const cards = grid ? Array.from(grid.querySelectorAll(".presdiv")) : [];

function getNoResults() {
  let note = byId("noResults");
  if (!note && grid) {
    note = document.createElement("p");
    note.id = "noResults";
    note.textContent = "No apartments match your search.";
    note.hidden = true;
    grid.parentNode.insertBefore(note, grid);
  }
  return note;
}


if (features.search) {
  const searchInput = byId("firstinput");
  if (searchInput && cards.length) {
    const note = getNoResults();

    searchInput.addEventListener("input", function () {
      const words = searchInput.value.trim().toLowerCase();
      let visibleCount = 0;
      cards.forEach(function (card) {
        const matches = card.textContent.toLowerCase().includes(words);
        card.hidden = !matches;
        if (matches) visibleCount++;
      });
      if (note) note.hidden = visibleCount !== 0;
    });

    searchInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        const target = byId("listings");
        if (target) target.scrollIntoView({ behavior: "smooth" });
      }
    });
  }
}


if (features.sort && grid && cards.length) {
  const tools = document.createElement("div");
  tools.className = "listing-tools";
  const select = document.createElement("select");
  select.id = "sortSelect";
  select.innerHTML =
    '<option value="default">Sort: Featured</option>' +
    '<option value="low">Price: low to high</option>' +
    '<option value="high">Price: high to low</option>';
  tools.appendChild(select);
  grid.parentNode.insertBefore(tools, grid);

  const originalOrder = cards.slice();

  const priceOf = function (card) {
    const rent = card.querySelector(".rent");
    return rent ? parseInt(rent.textContent.replace(/\D/g, ""), 10) || 0 : 0;
  };

  select.addEventListener("change", function () {
    const list = originalOrder.slice();
    if (select.value === "low") list.sort(function (a, b) { return priceOf(a) - priceOf(b); });
    if (select.value === "high") list.sort(function (a, b) { return priceOf(b) - priceOf(a); });
    list.forEach(function (card) { grid.appendChild(card); });
  });
}


if (features.menu) {
  const menuButton = byId("menuToggle");
  if (menuButton && menuButton.parentElement) {
    const holder = menuButton.parentElement;
    holder.style.position = "relative";

    const panel = document.createElement("div");
    panel.id = "menuPanel";
    panel.hidden = true;
    panel.innerHTML =
      '<a href="#home">Home</a>' +
      '<a href="#listings">Rentals</a>' +
      '<a href="#contact">Contact</a>';
    holder.appendChild(panel);
    menuButton.setAttribute("aria-expanded", "false");

    const closeMenu = function () {
      panel.hidden = true;
      menuButton.setAttribute("aria-expanded", "false");
    };

    menuButton.addEventListener("click", function (event) {
      event.stopPropagation();
      const willOpen = panel.hidden;
      panel.hidden = !willOpen;
      menuButton.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("click", function (event) {
      if (!panel.contains(event.target)) closeMenu();
    });

    panel.addEventListener("click", function (event) {
      if (event.target.tagName === "A") closeMenu();
    });
  }
}


if (features.contactLinks) {
  document.addEventListener("click", function (event) {
    const link = event.target.closest('a[href="#contact"]');
    if (!link) return;
    const footer = document.querySelector(".site-footer");
    if (footer) {
      event.preventDefault();
      footer.scrollIntoView({ behavior: "smooth" });
    }
  });
}


if (features.addProperty) {
  let modal = byId("propertyModal");

  if (!modal) {
    const field = function (id, label, type) {
      return '<label>' + label +
        '<input type="' + type + '" id="' + id + '">' +
        '<small class="error" data-for="' + id + '"></small></label>';
    };
    modal = document.createElement("div");
    modal.id = "propertyModal";
    modal.hidden = true;
    modal.innerHTML =
      '<div id="propertyBox">' +
        '<button id="closeModal" aria-label="Close">&times;</button>' +
        '<h2>Add your property</h2>' +
        '<form id="propertyForm" novalidate>' +
          field("pName", "Property name", "text") +
          field("pLocation", "Location", "text") +
          field("pRent", "Yearly rent (&#8358;)", "text") +
          field("pPhone", "Your phone number", "tel") +
          '<button type="submit" id="submitProperty">Submit</button>' +
          '<p id="formMessage" hidden></p>' +
        '</form>' +
      '</div>';
    document.body.appendChild(modal);
  }

  const form = byId("propertyForm");
  const message = byId("formMessage");

  const openModal = function (event) {
    event.preventDefault();
    modal.hidden = false;
    byId("pName").focus();
  };

  const closeModal = function () { modal.hidden = true; };

  const openers = Array.from(queryAll(".add-property"));
  queryAll("a").forEach(function (link) {
    const text = link.textContent.trim().toLowerCase();
    if ((text === "add property" || text === "list your property") && !openers.includes(link)) {
      openers.push(link);
    }
  });
  openers.forEach(function (link) { link.addEventListener("click", openModal); });

  byId("closeModal").addEventListener("click", closeModal);

  modal.addEventListener("click", function (event) {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeModal();
  });

  const setError = function (fieldId, text) {
    document.querySelector('.error[data-for="' + fieldId + '"]').textContent = text;
    byId(fieldId).classList.toggle("invalid", text !== "");
  };

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = byId("pName").value.trim();
    const location = byId("pLocation").value.trim();
    const rent = byId("pRent").value.replace(/\D/g, "");
    const phone = byId("pPhone").value.replace(/\s/g, "");

    const nameOk = name.length >= 3;
    const locationOk = location.length >= 3;
    const rentOk = rent.length >= 5;
    const phoneOk = /^(0|\+?234)[789]\d{9}$/.test(phone);

    setError("pName", nameOk ? "" : "Enter the property name.");
    setError("pLocation", locationOk ? "" : "Enter the location.");
    setError("pRent", rentOk ? "" : "Enter the yearly rent in numbers.");
    setError("pPhone", phoneOk ? "" : "Enter a valid Nigerian phone number.");

    if (!(nameOk && locationOk && rentOk && phoneOk)) {
      message.hidden = true;
      return;
    }

    message.textContent = "Thank you! We received " + name + " and will contact you on " + phone + ".";
    message.hidden = false;
    form.reset();
  });
}


if (features.hearts) {
  let favorites = [];
  try { favorites = JSON.parse(localStorage.getItem("danielhaven-favs") || "[]"); } catch (error) { favorites = []; }

  const saveFavorites = function () {
    try { localStorage.setItem("danielhaven-favs", JSON.stringify(favorites)); } catch (error) {}
  };

  cards.forEach(function (card) {
    const titleElement = card.querySelector(".houseone-h3");
    if (!titleElement) return;
    const title = titleElement.textContent.trim();
    const heart = document.createElement("button");
    heart.className = "heart";
    heart.setAttribute("aria-label", "Save " + title);

    const paint = function () {
      const saved = favorites.includes(title);
      heart.textContent = saved ? "\u2665" : "\u2661";
      heart.classList.toggle("on", saved);
    };

    heart.addEventListener("click", function () {
      if (favorites.includes(title)) {
        favorites = favorites.filter(function (name) { return name !== title; });
      } else {
        favorites.push(title);
      }
      saveFavorites();
      paint();
    });

    paint();
    card.appendChild(heart);
  });
}


if (features.footerYear) {
  const footerBottom = document.querySelector(".footer-bottom");
  if (footerBottom) {
    footerBottom.innerHTML = "&copy; " + new Date().getFullYear() + " Daniel Haven. All rights reserved.";
  }
}


if (features.backToTop) {
  const topButton = document.createElement("button");
  topButton.id = "backToTop";
  topButton.textContent = "\u2191";
  topButton.setAttribute("aria-label", "Back to top");
  topButton.hidden = true;
  document.body.appendChild(topButton);

  window.addEventListener("scroll", function () {
    topButton.hidden = window.scrollY < 400;
  });

  topButton.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}