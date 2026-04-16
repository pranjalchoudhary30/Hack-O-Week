const contacts = [
    { name: "Aarav", phone: "9876543210", city: "Pune" },
    { name: "Priya", phone: "9123456780", city: "Mumbai" },
    { name: "Neha", phone: "9988776655", city: "Delhi" }
];

const contactForm = document.getElementById("contactForm");
const nameInput = document.getElementById("nameInput");
const phoneInput = document.getElementById("phoneInput");
const cityInput = document.getElementById("cityInput");
const searchInput = document.getElementById("searchInput");
const contactGrid = document.getElementById("contactGrid");
const contactCount = document.getElementById("contactCount");
const matchCount = document.getElementById("matchCount");

function renderContacts() {
    const query = searchInput.value.trim().toLowerCase();
    const sorted = [...contacts].sort((a, b) => a.name.localeCompare(b.name));
    const filtered = sorted.filter((contact) =>
        [contact.name, contact.phone, contact.city].join(" ").toLowerCase().includes(query)
    );

    contactGrid.innerHTML = filtered
        .map(
            (contact) => `
            <article class="contact-card">
                <h3>${contact.name}</h3>
                <p><strong>Phone:</strong> ${contact.phone}</p>
                <p><strong>City:</strong> ${contact.city || "Not set"}</p>
            </article>
        `
        )
        .join("");

    contactCount.textContent = `${contacts.length} Contacts`;
    matchCount.textContent = `${filtered.length} Matches`;
}

contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    contacts.push({
        name: nameInput.value.trim(),
        phone: phoneInput.value.trim(),
        city: cityInput.value.trim()
    });

    contactForm.reset();
    renderContacts();
});

searchInput.addEventListener("input", renderContacts);

renderContacts();
