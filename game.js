// ===== KONFIGURACJA GRY =====
let scene, camera, renderer, player;
let obstacles = [];
let dogs = [];
let decorations = [];
let currentObstacleIndex = 0;
let score = 0;
let lives = 3;
let currentQuestion = null;
let isQuestionActive = false;

const keys = {
    w: false, a: false, s: false, d: false,
    ArrowUp: false, ArrowLeft: false, ArrowDown: false, ArrowRight: false,
    Space: false
};

// ===== ZADANIA MATEMATYCZNE =====
const mathQuestions = {
    fractionMultiplication: [
        {
            question: "Oblicz: 2/3 × 3/4 = ?",
            answers: ["6/12 (czyli 1/2)", "5/7", "6/7", "2/4"],
            correct: 0,
            hint: "Przemnóż liczniki (2×3=6) i mianowniki (3×4=12), potem uprość do 1/2",
            dog: "Bajla"
        },
        {
            question: "Oblicz: 1/2 × 4/5 = ?",
            answers: ["4/10 (czyli 2/5)", "5/7", "4/7", "1/5"],
            correct: 0,
            hint: "Liczniki: 1×4=4, Mianowniki: 2×5=10. Uprość przez 2!",
            dog: "Bolty"
        },
        {
            question: "Oblicz: 3/5 × 2/3 = ?",
            answers: ["6/15 (czyli 2/5)", "1/2", "5/8", "6/8"],
            correct: 0,
            hint: "3×2=6 (liczniki), 5×3=15 (mianowniki). Podziel przez 3!",
            dog: "Bajla"
        }
    ],
    fractionDivision: [
        {
            question: "Oblicz: 2/3 ÷ 1/4 = ?",
            answers: ["8/3", "2/12", "1/6", "3/8"],
            correct: 0,
            hint: "Dzielenie to mnożenie przez odwrotność! 2/3 × 4/1 = 8/3",
            dog: "Bolty"
        },
        {
            question: "Oblicz: 1/2 ÷ 3/4 = ?",
            answers: ["4/6 (czyli 2/3)", "3/8", "1/6", "3/2"],
            correct: 0,
            hint: "Odwróć drugi ułamek: 1/2 × 4/3 = 4/6 = 2/3",
            dog: "Bajla"
        },
        {
            question: "Oblicz: 4/5 ÷ 2/3 = ?",
            answers: ["12/10 (czyli 6/5)", "8/15", "2/15", "6/8"],
            correct: 0,
            hint: "4/5 × 3/2 = 12/10, uprość przez 2 do 6/5",
            dog: "Bolty"
        }
    ],
    percentToFraction: [
        {
            question: "Zamień 25% na ułamek zwykły:",
            answers: ["1/4", "1/2", "2/5", "1/5"],
            correct: 0,
            hint: "25% = 25/100, uprość przez 25",
            dog: "Bajla"
        },
        {
            question: "Zamień 50% na ułamek zwykły:",
            answers: ["1/2", "1/4", "2/3", "3/5"],
            correct: 0,
            hint: "50% = 50/100 = 1/2",
            dog: "Bolty"
        },
        {
            question: "Zamień 75% na ułamek zwykły:",
            answers: ["3/4", "2/3", "4/5", "7/10"],
            correct: 0,
            hint: "75% = 75/100, uprość przez 25",
            dog: "Bajla"
        }
    ],
    percentToDecimal: [
        {
            question: "Zamień 40% na liczbę dziesiętną:",
            answers: ["0.4", "0.04", "4.0", "0.44"],
            correct: 0,
            hint: "Podziel przez 100: 40 ÷ 100 = 0.4",
            dog: "Bolty"
        },
        {
            question: "Zamień 15% na liczbę dziesiętną:",
            answers: ["0.15", "1.5", "0.015", "15.0"],
            correct: 0,
            hint: "15% = 15/100 = 0.15",
            dog: "Bajla"
        },
        {
            question: "Zamień 8% na liczbę dziesiętną:",
            answers: ["0.08", "0.8", "8.0", "0.008"],
            correct: 0,
            hint: "8 ÷ 100 = 0.08",
            dog: "Bolty"
        }
    ],
    decimalToPercent: [
        {
            question: "Zamień 0.6 na procent:",
            answers: ["60%", "6%", "0.6%", "600%"],
            correct: 0,
            hint: "Pomnóż przez 100: 0.6 × 100 = 60%",
            dog: "Bajla"
        },
        {
            question: "Zamień 0.25 na procent:",
            answers: ["25%", "2.5%", "250%", "0.25%"],
            correct: 0,
            hint: "0.25 × 100 = 25%",
            dog: "Bolty"
        }
    ]
};

// Zbierz wszystkie pytania w jedną tablicę
let allQuestions = [];
for (let category in mathQuestions) {
    allQuestions = allQuestions.concat(mathQuestions[category]);
}

// Wymieszaj pytania
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

allQuestions = shuffleArray(allQuestions).slice(0, 10); // Wybierz 10 losowych pytań

// ===== INICJALIZACJA THREE.JS =====
function init() {
    // Scena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB); // Niebieskie niebo
    scene.fog = new THREE.Fog(0x87CEEB, 50, 200);

    // Kamera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 10);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    document.getElementById('game-container').appendChild(renderer.domElement);

    // Światło
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.left = -50;
    directionalLight.shadow.camera.right = 50;
    directionalLight.shadow.camera.top = 50;
    directionalLight.shadow.camera.bottom = -50;
    scene.add(directionalLight);

    // Podłoże (trawa)
    const groundGeometry = new THREE.PlaneGeometry(200, 200);
    const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x7CFC00 }); // Jasnozielona trawa
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Ścieżka (tor)
    const pathGeometry = new THREE.PlaneGeometry(8, 100);
    const pathMaterial = new THREE.MeshLambertMaterial({ color: 0xD2B48C }); // Piaskowa ścieżka
    const path = new THREE.Mesh(pathGeometry, pathMaterial);
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, 0.01, -40);
    path.receiveShadow = true;
    scene.add(path);

    // Gracz
    createPlayer();

    // Bajla i Bolty (psy)
    createDogs();

    // Przeszkody
    createObstacles();

    // Dekoracje (konie, drzewa, kwiaty)
    createDecorations();

    // Event listenery
    window.addEventListener('keydown', (e) => {
        if (keys.hasOwnProperty(e.key)) {
            keys[e.key] = true;
        }
        if (e.key === ' ') {
            e.preventDefault();
            jump();
        }
    });

    window.addEventListener('keyup', (e) => {
        if (keys.hasOwnProperty(e.key)) {
            keys[e.key] = false;
        }
    });

    window.addEventListener('resize', onWindowResize);

    // Ukryj ekran ładowania
    setTimeout(() => {
        document.getElementById('loading-screen').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('loading-screen').style.display = 'none';
        }, 500);
    }, 2000);

    // Start animacji
    animate();
}

// ===== TWORZENIE GRACZA =====
function createPlayer() {
    const playerGroup = new THREE.Group();

    // Ciało
    const bodyGeometry = new THREE.CylinderGeometry(0.5, 0.5, 1.5, 8);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0xFF69B4 }); // Różowy
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1;
    body.castShadow = true;
    playerGroup.add(body);

    // Głowa
    const headGeometry = new THREE.SphereGeometry(0.4, 8, 8);
    const headMaterial = new THREE.MeshLambertMaterial({ color: 0xFFB6C1 }); // Jasnoróżowy
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 2;
    head.castShadow = true;
    playerGroup.add(head);

    playerGroup.position.set(0, 0, 5);
    scene.add(playerGroup);

    player = {
        mesh: playerGroup,
        velocity: new THREE.Vector3(0, 0, 0),
        speed: 0.15,
        jumpPower: 0.3,
        isJumping: false
    };
}

// ===== TWORZENIE PSÓW =====
function createDogs() {
    // Bajla (biszkoptowy Cocker Spaniel) - po lewej
    const bajla = createDog(0xD2691E, -3, -2); // Brązowy (biszkoptowy)
    dogs.push({ mesh: bajla, name: "Bajla", color: 0xD2691E });

    // Bolty (biało-czarny Cavalier) - po prawej
    const bolty = createDog(0xFFFFFF, 3, -2); // Biały (z czarnymi plamami)
    // Dodaj czarne plamy
    const spotGeometry = new THREE.SphereGeometry(0.2, 8, 8);
    const spotMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
    const spot1 = new THREE.Mesh(spotGeometry, spotMaterial);
    spot1.position.set(0.3, 0.4, 0.3);
    bolty.add(spot1);
    const spot2 = new THREE.Mesh(spotGeometry, spotMaterial);
    spot2.position.set(-0.3, 0.4, 0.3);
    bolty.add(spot2);

    dogs.push({ mesh: bolty, name: "Bolty", color: 0xFFFFFF });
}

function createDog(color, x, z) {
    const dogGroup = new THREE.Group();

    // Ciało
    const bodyGeometry = new THREE.BoxGeometry(0.8, 0.5, 1.2);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: color });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.4;
    body.castShadow = true;
    dogGroup.add(body);

    // Głowa
    const headGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.6);
    const head = new THREE.Mesh(headGeometry, bodyMaterial);
    head.position.set(0, 0.5, 0.7);
    head.castShadow = true;
    dogGroup.add(head);

    // Uszy (długie, zwisające)
    const earGeometry = new THREE.BoxGeometry(0.2, 0.6, 0.1);
    const leftEar = new THREE.Mesh(earGeometry, bodyMaterial);
    leftEar.position.set(-0.3, 0.4, 0.8);
    dogGroup.add(leftEar);
    const rightEar = new THREE.Mesh(earGeometry, bodyMaterial);
    rightEar.position.set(0.3, 0.4, 0.8);
    dogGroup.add(rightEar);

    // Ogon
    const tailGeometry = new THREE.CylinderGeometry(0.1, 0.05, 0.8);
    const tail = new THREE.Mesh(tailGeometry, bodyMaterial);
    tail.position.set(0, 0.6, -0.6);
    tail.rotation.x = Math.PI / 4;
    dogGroup.add(tail);

    // Nogi
    const legGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.5);
    const positions = [
        [-0.3, 0.25, 0.4],
        [0.3, 0.25, 0.4],
        [-0.3, 0.25, -0.3],
        [0.3, 0.25, -0.3]
    ];
    positions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, bodyMaterial);
        leg.position.set(pos[0], pos[1], pos[2]);
        leg.castShadow = true;
        dogGroup.add(leg);
    });

    dogGroup.position.set(x, 0, z);
    scene.add(dogGroup);

    // Animacja machania ogonem
    dogGroup.userData.tailAnimation = 0;

    return dogGroup;
}

// ===== TWORZENIE PRZESZKÓD =====
function createObstacles() {
    const obstacleColors = [0xFF6B6B, 0x4ECDC4, 0xFFE66D, 0x95E1D3, 0xF38181, 0xAA96DA, 0xFCBAD3, 0xA8E6CF, 0xFFD3B6, 0xFFAAA5];

    for (let i = 0; i < 10; i++) {
        const obstacleGroup = new THREE.Group();

        // Bariera (przeszkoda do przeskoczenia)
        const barrierGeometry = new THREE.BoxGeometry(4, 1.5, 0.3);
        const barrierMaterial = new THREE.MeshLambertMaterial({ color: obstacleColors[i] });
        const barrier = new THREE.Mesh(barrierGeometry, barrierMaterial);
        barrier.position.y = 0.75;
        barrier.castShadow = true;
        obstacleGroup.add(barrier);

        // Słupki
        const postGeometry = new THREE.CylinderGeometry(0.15, 0.15, 1.5);
        const postMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        const leftPost = new THREE.Mesh(postGeometry, postMaterial);
        leftPost.position.set(-2, 0.75, 0);
        leftPost.castShadow = true;
        obstacleGroup.add(leftPost);
        const rightPost = new THREE.Mesh(postGeometry, postMaterial);
        rightPost.position.set(2, 0.75, 0);
        rightPost.castShadow = true;
        obstacleGroup.add(rightPost);

        // Numer przeszkody
        const numberGeometry = new THREE.BoxGeometry(0.8, 0.8, 0.1);
        const numberMaterial = new THREE.MeshLambertMaterial({ color: 0xFFFFFF });
        const number = new THREE.Mesh(numberGeometry, numberMaterial);
        number.position.set(0, 2.5, 0);
        obstacleGroup.add(number);

        obstacleGroup.position.set(0, 0, -10 - i * 10);
        obstacleGroup.userData.index = i;
        obstacleGroup.userData.question = allQuestions[i];
        scene.add(obstacleGroup);

        obstacles.push(obstacleGroup);
    }
}

// ===== TWORZENIE DEKORACJI =====
function createDecorations() {
    // Konie
    for (let i = 0; i < 5; i++) {
        const horse = createHorse();
        const side = Math.random() > 0.5 ? -1 : 1;
        horse.position.set(side * (10 + Math.random() * 10), 0, -20 - i * 15);
        decorations.push(horse);
    }

    // Drzewa
    for (let i = 0; i < 15; i++) {
        const tree = createTree();
        const side = Math.random() > 0.5 ? -1 : 1;
        tree.position.set(side * (12 + Math.random() * 15), 0, -5 - i * 8);
        decorations.push(tree);
    }

    // Kwiaty
    for (let i = 0; i < 20; i++) {
        const flower = createFlower();
        const side = Math.random() > 0.5 ? -1 : 1;
        flower.position.set(side * (6 + Math.random() * 8), 0, -3 - i * 5);
        decorations.push(flower);
    }
}

function createHorse() {
    const horseGroup = new THREE.Group();

    // Ciało
    const bodyGeometry = new THREE.BoxGeometry(1, 1, 2);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 }); // Brązowy
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1.5;
    body.castShadow = true;
    horseGroup.add(body);

    // Głowa i szyja
    const neckGeometry = new THREE.CylinderGeometry(0.3, 0.3, 1);
    const neck = new THREE.Mesh(neckGeometry, bodyMaterial);
    neck.position.set(0, 2, 1);
    neck.rotation.x = Math.PI / 6;
    horseGroup.add(neck);

    const headGeometry = new THREE.BoxGeometry(0.5, 0.6, 0.7);
    const head = new THREE.Mesh(headGeometry, bodyMaterial);
    head.position.set(0, 2.5, 1.5);
    horseGroup.add(head);

    // Nogi
    const legGeometry = new THREE.CylinderGeometry(0.15, 0.15, 1.5);
    const legPositions = [
        [-0.4, 0.75, 0.7],
        [0.4, 0.75, 0.7],
        [-0.4, 0.75, -0.7],
        [0.4, 0.75, -0.7]
    ];
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, bodyMaterial);
        leg.position.set(pos[0], pos[1], pos[2]);
        leg.castShadow = true;
        horseGroup.add(leg);
    });

    // Grzywa
    const maneGeometry = new THREE.BoxGeometry(0.6, 0.4, 0.2);
    const maneMaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });
    const mane = new THREE.Mesh(maneGeometry, maneMaterial);
    mane.position.set(0, 2.2, 1);
    horseGroup.add(mane);

    scene.add(horseGroup);
    return horseGroup;
}

function createTree() {
    const treeGroup = new THREE.Group();

    // Pień
    const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.4, 3);
    const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 1.5;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    // Korona
    const crownGeometry = new THREE.SphereGeometry(1.5, 8, 8);
    const crownMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });
    const crown = new THREE.Mesh(crownGeometry, crownMaterial);
    crown.position.y = 3.5;
    crown.castShadow = true;
    treeGroup.add(crown);

    scene.add(treeGroup);
    return treeGroup;
}

function createFlower() {
    const flowerGroup = new THREE.Group();

    // Łodyga
    const stemGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.5);
    const stemMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });
    const stem = new THREE.Mesh(stemGeometry, stemMaterial);
    stem.position.y = 0.25;
    flowerGroup.add(stem);

    // Główka kwiatu
    const petalGeometry = new THREE.SphereGeometry(0.2, 6, 6);
    const colors = [0xFF69B4, 0xFFD700, 0xFF6347, 0x9370DB, 0xFFB6C1];
    const petalMaterial = new THREE.MeshLambertMaterial({ color: colors[Math.floor(Math.random() * colors.length)] });
    const flower = new THREE.Mesh(petalGeometry, petalMaterial);
    flower.position.y = 0.5;
    flowerGroup.add(flower);

    scene.add(flowerGroup);
    return flowerGroup;
}

// ===== RUCH GRACZA =====
function updatePlayer() {
    const moveX = (keys.a || keys.ArrowLeft ? -1 : 0) + (keys.d || keys.ArrowRight ? 1 : 0);
    const moveZ = (keys.w || keys.ArrowUp ? -1 : 0) + (keys.s || keys.ArrowDown ? 1 : 0);

    player.velocity.x = moveX * player.speed;
    player.velocity.z = moveZ * player.speed;

    // Grawitacja
    if (player.mesh.position.y > 0 || player.velocity.y > 0) {
        player.velocity.y -= 0.02;
    }

    // Aktualizuj pozycję
    player.mesh.position.add(player.velocity);

    // Sprawdź czy gracz dotknął ziemi
    if (player.mesh.position.y <= 0) {
        player.mesh.position.y = 0;
        player.velocity.y = 0;
        player.isJumping = false;
    }

    // Ograniczenia ruchu (nie wychodź ze ścieżki)
    player.mesh.position.x = Math.max(-3, Math.min(3, player.mesh.position.x));

    // Kamera podąża za graczem
    camera.position.x = player.mesh.position.x;
    camera.position.z = player.mesh.position.z + 10;
    camera.position.y = player.mesh.position.y + 5;
    camera.lookAt(player.mesh.position);

    // Sprawdź kolizje z przeszkodami
    checkObstacleCollision();
}

function jump() {
    if (!player.isJumping && !isQuestionActive) {
        player.velocity.y = player.jumpPower;
        player.isJumping = true;
    }
}

// ===== KOLIZJE I PYTANIA =====
function checkObstacleCollision() {
    if (isQuestionActive) return;

    obstacles.forEach(obstacle => {
        const distance = player.mesh.position.distanceTo(obstacle.position);
        if (distance < 3 && obstacle.userData.index === currentObstacleIndex) {
            showQuestion(obstacle.userData.question);
        }
    });
}

function showQuestion(question) {
    isQuestionActive = true;
    currentQuestion = question;

    const modal = document.getElementById('question-modal');
    const questionText = document.getElementById('question-text');
    const answerOptions = document.getElementById('answer-options');
    const hintText = document.getElementById('hint-text');
    const dogName = document.querySelector('.dog-name');
    const dogFace = document.querySelector('.dog-face');

    // Ustaw info o psie
    dogName.textContent = question.dog;
    if (question.dog === "Bajla") {
        dogFace.style.background = 'linear-gradient(135deg, #D2691E 0%, #8B4513 100%)';
        dogFace.textContent = '🐕';
    } else {
        dogFace.style.background = 'linear-gradient(135deg, #FFFFFF 0%, #E0E0E0 100%)';
        dogFace.textContent = '🐕';
    }

    questionText.textContent = question.question;
    hintText.textContent = question.hint;
    hintText.classList.add('hidden');

    answerOptions.innerHTML = '';
    question.answers.forEach((answer, index) => {
        const btn = document.createElement('button');
        btn.className = 'answer-btn';
        btn.textContent = answer;
        btn.onclick = () => checkAnswer(index);
        answerOptions.appendChild(btn);
    });

    document.getElementById('hint-btn').onclick = () => {
        hintText.classList.remove('hidden');
    };

    modal.classList.remove('hidden');
}

function checkAnswer(selectedIndex) {
    const feedback = document.getElementById('feedback');
    const buttons = document.querySelectorAll('.answer-btn');

    buttons.forEach(btn => btn.disabled = true);

    if (selectedIndex === currentQuestion.correct) {
        buttons[selectedIndex].classList.add('correct');
        feedback.textContent = '🎉 Świetnie! Poprawna odpowiedź!';
        feedback.className = 'correct';
        feedback.classList.remove('hidden');

        score += 100;
        document.getElementById('score').textContent = score;

        setTimeout(() => {
            closeQuestion();
            currentObstacleIndex++;
            document.getElementById('current-obstacle').textContent = currentObstacleIndex;

            if (currentObstacleIndex >= 10) {
                showVictory();
            }
        }, 2000);
    } else {
        buttons[selectedIndex].classList.add('wrong');
        buttons[currentQuestion.correct].classList.add('correct');
        feedback.textContent = '❌ Niepoprawnie! Spróbuj ponownie za chwilę.';
        feedback.className = 'wrong';
        feedback.classList.remove('hidden');

        lives--;
        document.getElementById('lives').textContent = lives;

        if (lives <= 0) {
            setTimeout(() => {
                alert('Koniec gry! Spróbuj jeszcze raz.');
                location.reload();
            }, 2000);
        } else {
            setTimeout(() => {
                closeQuestion();
                currentObstacleIndex++;
                document.getElementById('current-obstacle').textContent = currentObstacleIndex;

                if (currentObstacleIndex >= 10) {
                    showVictory();
                }
            }, 2000);
        }
    }
}

function closeQuestion() {
    document.getElementById('question-modal').classList.add('hidden');
    document.getElementById('feedback').classList.add('hidden');
    isQuestionActive = false;
}

function showVictory() {
    document.getElementById('final-score').textContent = score;
    document.getElementById('victory-modal').classList.remove('hidden');

    document.getElementById('restart-btn').onclick = () => {
        location.reload();
    };
}

// ===== ANIMACJE =====
function animate() {
    requestAnimationFrame(animate);

    if (!isQuestionActive) {
        updatePlayer();
    }

    // Animuj psy (machanie ogonem)
    dogs.forEach(dog => {
        dog.mesh.userData.tailAnimation += 0.1;
        const tail = dog.mesh.children.find(child => child.geometry.type === 'CylinderGeometry' && child.position.z < 0);
        if (tail) {
            tail.rotation.z = Math.sin(dog.mesh.userData.tailAnimation) * 0.3;
        }
    });

    // Animuj konie (lekkie kołysanie)
    decorations.forEach((decoration, index) => {
        if (decoration.children[0] && decoration.children[0].geometry.parameters && decoration.children[0].geometry.parameters.width === 1) {
            decoration.rotation.y = Math.sin(Date.now() * 0.001 + index) * 0.1;
        }
    });

    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// ===== START GRY =====
init();
