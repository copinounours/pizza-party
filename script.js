const introModal = document.getElementById('intro-modal');
const startBtn = document.getElementById('start-game-btn');

if (startBtn && introModal) {
    startBtn.addEventListener('click', () => {
        console.log("Clic sur le bouton Start !");

        introModal.classList.add('hidden');

        if (!musicStarted && typeof bgMusic !== 'undefined') {
            bgMusic.play().then(() => {
                const musicBtn = document.getElementById('music-btn');
                if (musicBtn) musicBtn.textContent = "🔊";
                musicStarted = true;
            }).catch(e => console.log("Erreur audio (normal si pas d'interaction):", e));
        }
    });
} else {
    console.error("Erreur : Le bouton 'start-game-btn' ou la modale 'intro-modal' est introuvable dans le HTML.");
}

const pizzaTarget = document.getElementById('pizza-target');
const sauceLayer = document.getElementById('sauce-layer');
const toppingsLayer = document.getElementById('toppings-layer');
const cookBtn = document.getElementById('cook-btn');
const chefNameInput = document.getElementById('chef-name');
const btnLogin = document.getElementById('btn-mode-login');
const btnRegister = document.getElementById('btn-mode-register');
const formTitle = document.getElementById('form-title');

const modalOverlay = document.getElementById('game-modal');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalImg = document.getElementById('modal-img');
const modalBtn = document.getElementById('modal-btn');

const bgMusic = document.getElementById('bg-music');
const musicBtn = document.getElementById('music-btn');

let pizzaState = {
    sauce: null,
    toppings: []
};

let isLoginMode = true;
let musicStarted = false;
bgMusic.volume = 0.3;

function toggleMusic() {
    if (bgMusic.paused) {
        bgMusic.play();
        musicBtn.textContent = "🔊";
    } else {
        bgMusic.pause();
        musicBtn.textContent = "🔇";
    }
}

musicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMusic();
    musicStarted = true;
});

document.body.addEventListener('click', () => {
    if (!musicStarted) {
        bgMusic.play().then(() => {
            musicBtn.textContent = "🔊";
            musicStarted = true;
        }).catch(() => {
            console.log("Lecture auto bloquée, en attente d'interaction");
        });
    }
}, { once: true });

function showModal(type, message) {
    modalOverlay.classList.remove('hidden');

    if (type === 'error') {
        modalTitle.textContent = "Oh non ! 😭";
        modalTitle.style.color = "#d32f2f";
        modalMessage.textContent = message;
        modalBtn.style.display = "inline-block";

        modalImg.src = 'sadp.png';
    }
    else if (type === 'success') {
        modalTitle.textContent = "Mamma Mia ! 🎉";
        modalTitle.style.color = "#4CAF50";
        modalMessage.textContent = message;
        modalBtn.style.display = "none";

        modalImg.src = 'happyp.jpg';
    }
}

modalBtn.addEventListener('click', () => {
    modalOverlay.classList.add('hidden');
});

function setMode(login) {
    isLoginMode = login;
    if (login) {
        btnLogin.classList.add('active');
        btnRegister.classList.remove('active');
        cookBtn.textContent = "🔥 S'IDENTIFIER";
        cookBtn.style.background = "linear-gradient(to bottom, var(--btn-green-top), var(--btn-green-bottom))";
        cookBtn.style.boxShadow = "0 8px 0 #2E7D32, 0 10px 20px rgba(0,0,0,0.3)";
        formTitle.textContent = "Au fourneau, Chef !";
    } else {
        btnRegister.classList.add('active');
        btnLogin.classList.remove('active');
        cookBtn.textContent = "💾 CRÉER MA RECETTE";
        cookBtn.style.background = "linear-gradient(to bottom, var(--btn-blue-top), var(--btn-blue-bottom))";
        cookBtn.style.boxShadow = "0 8px 0 #0D47A1, 0 10px 20px rgba(0,0,0,0.3)";
        formTitle.textContent = "Nouveau Chef !";
    }
    resetPizza();
}

btnLogin.addEventListener('click', () => setMode(true));
btnRegister.addEventListener('click', () => setMode(false));

function resetPizza() {
    pizzaState = { sauce: null, toppings: [] };
    sauceLayer.className = 'layer sauce-hidden';
    toppingsLayer.innerHTML = '';
}

document.querySelectorAll('[draggable="true"]').forEach(item => {
    item.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('type', item.dataset.type);
        e.dataTransfer.setData('value', item.dataset.flavor || item.dataset.item);
        e.dataTransfer.effectAllowed = "copy";
    });
});

pizzaTarget.addEventListener('dragover', (e) => {
    e.preventDefault();
    pizzaTarget.classList.add('droppable-hover');
});

pizzaTarget.addEventListener('dragleave', () => {
    pizzaTarget.classList.remove('droppable-hover');
});

pizzaTarget.addEventListener('drop', (e) => {
    e.preventDefault();
    pizzaTarget.classList.remove('droppable-hover');

    const type = e.dataTransfer.getData('type');
    const value = e.dataTransfer.getData('value');

    if (type === 'sauce') {
        applySauce(value);
    } else if (type === 'topping') {
        const rect = pizzaTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        addTopping(value, x, y);
    }
});

function applySauce(flavor) {
    if (flavor === 'tomate') {
        sauceLayer.className = 'layer sauce-tomate';
        pizzaState.sauce = 'tomate';
    } else if (flavor === 'creme') {
        sauceLayer.className = 'layer sauce-creme';
        pizzaState.sauce = 'creme';
    }
}

function addTopping(item, x, y) {
    const el = document.createElement('div');
    el.classList.add('placed-topping');
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;

    if (item === 'pepperoni') {
        el.classList.add('real-pepperoni-style');
    } else {
        let icon = '';
        switch (item) {
            case 'mushroom': icon = '🍄'; break;
            case 'olive': icon = '⚫'; break;
            case 'cheese': icon = '🧀'; break;
        }
        el.textContent = icon;
    }

    el.style.transform = `translate(-50%, -50%) rotate(${Math.random() * 360}deg)`;

    el.addEventListener('click', (e) => {
        e.stopPropagation();
        el.style.transition = "transform 0.2s";
        el.style.transform = "translate(-50%, -50%) scale(0)";
        setTimeout(() => {
            el.remove();
            const index = pizzaState.toppings.indexOf(item);
            if (index > -1) pizzaState.toppings.splice(index, 1);
        }, 200);
    });

    toppingsLayer.appendChild(el);
    pizzaState.toppings.push(item);
}

cookBtn.addEventListener('click', async () => {
    const chefName = chefNameInput.value.trim();

    if (!chefName) { showModal('error', "Hé ! Il manque le nom du Chef !"); return; }
    if (!pizzaState.sauce) { showModal('error', "Une pizza sans sauce ? Impossible ! Utilisez la louche."); return; }
    if (pizzaState.toppings.length === 0) { showModal('error', "C'est un peu vide... Ajoutez des ingrédients !"); return; }

    cookBtn.classList.remove('pulse-animation');
    void cookBtn.offsetWidth;
    cookBtn.classList.add('pulse-animation');

    const counts = pizzaState.toppings.reduce((acc, curr) => {
        acc[curr] = (acc[curr] || 0) + 1;
        return acc;
    }, {});

    const signature = `SAUCE:${pizzaState.sauce}|P:${counts.pepperoni || 0}|M:${counts.mushroom || 0}|O:${counts.olive || 0}|C:${counts.cheese || 0}`;

    const endpoint = isLoginMode ? '/login' : '/register';
    const url = `/api${endpoint}`;
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: chefName, signature: signature })
        });
        const data = await response.json();

        if (data.success) {
            if (isLoginMode) {
                showModal('success', "Authentification réussie ! Ouverture du QG...");
                setTimeout(() => {
                    window.open("https://www.instagram.com/bde_info_mtp/", "_blank");
                    modalOverlay.classList.add('hidden');
                    resetPizza();
                }, 2000);
            } else {
                showModal('success', "Compte créé avec succès ! Connectez-vous maintenant.");
                setTimeout(() => {
                    modalOverlay.classList.add('hidden');
                    setMode(true);
                }, 2000);
            }
        } else {
            showModal('error', data.message || "Mauvaise recette ! Ce n'est pas le bon mot de passe.");
        }
    } catch (error) {
        console.error(error);
        showModal('error', "Erreur de connexion au four (serveur) ! Vérifiez qu'il est allumé.");
    }
});