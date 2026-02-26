// UTILITY FUNCTIONS
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const icon = document.getElementById('toast-icon');
    const msg = document.getElementById('toast-message');

    toast.className = 'toast show ' + type;
    msg.textContent = message;
    icon.textContent = type === 'success' ? '✓' : '✗';

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function copyToClipboard(elementId) {
    const element = document.getElementById(elementId);
    element.select();
    document.execCommand('copy');
    showToast('Teks disalin ke clipboard!');
}

function formatInGroups(text) {
    return text.match(/.{1,5}/g)?.join(' ') || text;
}

function cleanText(text) {
    return text.toUpperCase().replace(/[^A-Z]/g, '');
}

function mod26(n) {
    return ((n % 26) + 26) % 26;
}

function gcd(a, b) {
    return b === 0 ? a : gcd(b, a % b);
}

// TAB SWITCHING
function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.add('hidden');
    });
    document.getElementById(tabName + '-tab').classList.remove('hidden');

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
}

// VIGENERE CIPHER
function vigenereEncrypt() {
    const key = cleanText(document.getElementById('vigenere-key').value);
    const plaintext = cleanText(document.getElementById('vigenere-plaintext').value);

    if (!key) {
        showToast('Masukkan kunci terlebih dahulu!', 'error');
        return;
    }

    let result = '';
    let keyIndex = 0;

    for (let i = 0; i < plaintext.length; i++) {
        const char = plaintext[i];
        const charIndex = ALPHABET.indexOf(char);

        if (charIndex !== -1) {
            const keyChar = key[keyIndex % key.length];
            const keyCharIndex = ALPHABET.indexOf(keyChar);
            const encryptedIndex = (charIndex + keyCharIndex) % 26;
            result += ALPHABET[encryptedIndex];
            keyIndex++;
        }
    }

    document.getElementById('vigenere-result').value = formatInGroups(result);
}

function vigenereDecrypt() {
    const key = cleanText(document.getElementById('vigenere-key').value);
    const ciphertext = cleanText(document.getElementById('vigenere-result').value);

    if (!key) {
        showToast('Masukkan kunci terlebih dahulu!', 'error');
        return;
    }

    let result = '';
    let keyIndex = 0;

    for (let i = 0; i < ciphertext.length; i++) {
        const char = ciphertext[i];
        const charIndex = ALPHABET.indexOf(char);

        if (charIndex !== -1) {
            const keyChar = key[keyIndex % key.length];
            const keyCharIndex = ALPHABET.indexOf(keyChar);
            const decryptedIndex = (charIndex - keyCharIndex + 26) % 26;
            result += ALPHABET[decryptedIndex];
            keyIndex++;
        }
    }

    document.getElementById('vigenere-plaintext').value = result;
}

// AFFINE CIPHER
function getMMI(a) {
    for (let i = 1; i < 26; i++) {
        if ((a * i) % 26 === 1) return i;
    }
    return -1;
}

function isValidA(a) {
    return getMMI(a) !== -1;
}

function affineEncrypt() {
    const a = parseInt(document.getElementById('affine-a').value);
    const b = parseInt(document.getElementById('affine-b').value);
    const plaintext = cleanText(document.getElementById('affine-plaintext').value);

    if (!isValidA(a)) {
        showToast('Nilai a harus coprime dengan 26!', 'error');
        return;
    }

    let result = '';

    for (let i = 0; i < plaintext.length; i++) {
        const char = plaintext[i];
        const charIndex = ALPHABET.indexOf(char);

        if (charIndex !== -1) {
            const encryptedIndex = (a * charIndex + b) % 26;
            result += ALPHABET[encryptedIndex];
        }
    }

    document.getElementById('affine-result').value = formatInGroups(result);
}

function affineDecrypt() {
    const a = parseInt(document.getElementById('affine-a').value);
    const b = parseInt(document.getElementById('affine-b').value);
    const ciphertext = cleanText(document.getElementById('affine-result').value);

    if (!isValidA(a)) {
        showToast('Nilai a harus coprime dengan 26!', 'error');
        return;
    }

    const mmi = getMMI(a);
    let result = '';

    for (let i = 0; i < ciphertext.length; i++) {
        const char = ciphertext[i];
        const charIndex = ALPHABET.indexOf(char);

        if (charIndex !== -1) {
            let decryptedIndex = (mmi * (charIndex - b)) % 26;
            if (decryptedIndex < 0) decryptedIndex += 26;
            result += ALPHABET[decryptedIndex];
        }
    }

    document.getElementById('affine-plaintext').value = result;
}

// PLAYFAIR CIPHER
const PLAYFAIR_ALPHABET = 'ABCDEFGHIKLMNOPQRSTUVWXYZ';

function generatePlayfairMatrix(key) {
    const cleanKey = cleanText(key).replace(/J/g, 'I');
    const seen = new Set();
    const matrixChars = [];

    for (const char of cleanKey) {
        if (!seen.has(char)) {
            seen.add(char);
            matrixChars.push(char);
        }
    }

    for (const char of PLAYFAIR_ALPHABET) {
        if (!seen.has(char)) {
            seen.add(char);
            matrixChars.push(char);
        }
    }

    return matrixChars;
}

function updatePlayfairMatrix() {
    const key = document.getElementById('playfair-key').value;
    const matrix = generatePlayfairMatrix(key || 'KEYWORD');
    const container = document.getElementById('playfair-matrix');

    container.innerHTML = '';
    matrix.forEach(char => {
        const cell = document.createElement('div');
        cell.className = 'matrix-cell small';
        cell.textContent = char;
        container.appendChild(cell);
    });
}

function findPosition(matrix, char) {
    const idx = matrix.indexOf(char);
    return { row: Math.floor(idx / 5), col: idx % 5 };
}

function preparePlayfairText(text) {
    let cleanText = text.toUpperCase().replace(/[^A-Z]/g, '').replace(/J/g, 'I');
    const pairs = [];

    for (let i = 0; i < cleanText.length; i += 2) {
        let char1 = cleanText[i];
        let char2 = cleanText[i + 1];

        if (!char2) {
            char2 = 'Q';
        } else if (char1 === char2) {
            char2 = 'Q';
            i--;
        }

        pairs.push(char1 + char2);
    }

    return pairs;
}

function processPlayfairPair(matrix, pair, encrypt) {
    const pos1 = findPosition(matrix, pair[0]);
    const pos2 = findPosition(matrix, pair[1]);
    const shift = encrypt ? 1 : -1;

    let result = '';

    if (pos1.row === pos2.row) {
        result += matrix[pos1.row * 5 + ((pos1.col + shift + 5) % 5)];
        result += matrix[pos2.row * 5 + ((pos2.col + shift + 5) % 5)];
    } else if (pos1.col === pos2.col) {
        result += matrix[((pos1.row + shift + 5) % 5) * 5 + pos1.col];
        result += matrix[((pos2.row + shift + 5) % 5) * 5 + pos2.col];
    } else {
        result += matrix[pos1.row * 5 + pos2.col];
        result += matrix[pos2.row * 5 + pos1.col];
    }

    return result;
}

function playfairEncrypt() {
    const key = document.getElementById('playfair-key').value;
    const plaintext = document.getElementById('playfair-plaintext').value;

    const matrix = generatePlayfairMatrix(key || 'KEYWORD');
    const pairs = preparePlayfairText(plaintext);
    let result = '';

    for (const pair of pairs) {
        result += processPlayfairPair(matrix, pair, true);
    }

    document.getElementById('playfair-result').value = formatInGroups(result);
}

function playfairDecrypt() {
    const key = document.getElementById('playfair-key').value;
    const ciphertext = cleanText(document.getElementById('playfair-result').value);

    const matrix = generatePlayfairMatrix(key || 'KEYWORD');
    const pairs = preparePlayfairText(ciphertext);
    let result = '';

    for (const pair of pairs) {
        result += processPlayfairPair(matrix, pair, false);
    }

    document.getElementById('playfair-plaintext').value = result;
}

document.addEventListener('DOMContentLoaded', function () {
    updatePlayfairMatrix();
});

// HILL CIPHER
let hillSize = 2;

function setHillSize(size) {
    hillSize = size;
    const container = document.getElementById('hill-matrix-container');
    const btn2 = document.getElementById('hill-btn-2x2');
    const btn3 = document.getElementById('hill-btn-3x3');

    if (size === 2) {
        container.className = 'matrix-grid cols-2';
        container.innerHTML = `
            <input type="number" class="matrix-input" id="hill-0-0" value="2" min="0" max="25">
            <input type="number" class="matrix-input" id="hill-0-1" value="3" min="0" max="25">
            <input type="number" class="matrix-input" id="hill-1-0" value="1" min="0" max="25">
            <input type="number" class="matrix-input" id="hill-1-1" value="4" min="0" max="25">
        `;
        btn2.style.background = 'var(--emerald)';
        btn2.style.color = 'white';
        btn3.style.background = 'white';
        btn3.style.color = 'black';
    } else {
        container.className = 'matrix-grid cols-3';
        container.innerHTML = `
            <input type="number" class="matrix-input" id="hill-0-0" value="2" min="0" max="25">
            <input type="number" class="matrix-input" id="hill-0-1" value="4" min="0" max="25">
            <input type="number" class="matrix-input" id="hill-0-2" value="5" min="0" max="25">
            <input type="number" class="matrix-input" id="hill-1-0" value="9" min="0" max="25">
            <input type="number" class="matrix-input" id="hill-1-1" value="2" min="0" max="25">
            <input type="number" class="matrix-input" id="hill-1-2" value="1" min="0" max="25">
            <input type="number" class="matrix-input" id="hill-2-0" value="3" min="0" max="25">
            <input type="number" class="matrix-input" id="hill-2-1" value="17" min="0" max="25">
            <input type="number" class="matrix-input" id="hill-2-2" value="7" min="0" max="25">
        `;
        btn2.style.background = 'white';
        btn2.style.color = 'black';
        btn3.style.background = 'var(--emerald)';
        btn3.style.color = 'white';
    }
}

function getHillMatrix() {
    const matrix = [];
    for (let i = 0; i < hillSize; i++) {
        matrix[i] = [];
        for (let j = 0; j < hillSize; j++) {
            const val = parseInt(document.getElementById(`hill-${i}-${j}`).value) || 0;
            matrix[i][j] = ((val % 26) + 26) % 26;
        }
    }
    return matrix;
}

function determinant2x2(matrix) {
    return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
}

function determinant3x3(matrix) {
    return matrix[0][0] * (matrix[1][1] * matrix[2][2] - matrix[1][2] * matrix[2][1]) -
        matrix[0][1] * (matrix[1][0] * matrix[2][2] - matrix[1][2] * matrix[2][0]) +
        matrix[0][2] * (matrix[1][0] * matrix[2][1] - matrix[1][1] * matrix[2][0]);
}

function isValidHillMatrix(matrix) {
    const n = matrix.length;
    let det = n === 2 ? determinant2x2(matrix) : determinant3x3(matrix);
    det = ((det % 26) + 26) % 26;
    return getMMI(det) !== -1;
}

function inverseMatrix(matrix) {
    const n = matrix.length;
    const det = n === 2 ? determinant2x2(matrix) : determinant3x3(matrix);
    const detMod = ((det % 26) + 26) % 26;
    const detInv = getMMI(detMod);

    if (n === 2) {
        return [
            [((matrix[1][1] * detInv) % 26 + 26) % 26, ((-matrix[0][1] * detInv) % 26 + 26) % 26],
            [((-matrix[1][0] * detInv) % 26 + 26) % 26, ((matrix[0][0] * detInv) % 26 + 26) % 26]
        ];
    } else {
        return matrix;
    }
}

function multiplyMatrixVector(matrix, vector) {
    const result = [];
    for (let i = 0; i < matrix.length; i++) {
        let sum = 0;
        for (let j = 0; j < vector.length; j++) {
            sum += matrix[i][j] * vector[j];
        }
        result.push(sum % 26);
    }
    return result;
}

function hillEncrypt() {
    const matrix = getHillMatrix();
    let plaintext = cleanText(document.getElementById('hill-plaintext').value);

    if (!isValidHillMatrix(matrix)) {
        showToast('Matriks tidak valid! Determinan harus coprime dengan 26.', 'error');
        return;
    }

    while (plaintext.length % hillSize !== 0) {
        plaintext += 'X';
    }

    let result = '';

    for (let i = 0; i < plaintext.length; i += hillSize) {
        const vector = [];
        for (let j = 0; j < hillSize; j++) {
            vector.push(ALPHABET.indexOf(plaintext[i + j]));
        }

        const encrypted = multiplyMatrixVector(matrix, vector);
        for (const val of encrypted) {
            result += ALPHABET[val];
        }
    }

    document.getElementById('hill-result').value = formatInGroups(result);
}

function hillDecrypt() {
    const matrix = getHillMatrix();
    const ciphertext = cleanText(document.getElementById('hill-result').value);

    if (!isValidHillMatrix(matrix)) {
        showToast('Matriks tidak valid! Determinan harus coprime dengan 26.', 'error');
        return;
    }

    const inverse = inverseMatrix(matrix);
    let result = '';

    for (let i = 0; i < ciphertext.length; i += hillSize) {
        const vector = [];
        for (let j = 0; j < hillSize; j++) {
            vector.push(ALPHABET.indexOf(ciphertext[i + j]));
        }

        const decrypted = multiplyMatrixVector(inverse, vector);
        for (const val of decrypted) {
            result += ALPHABET[val];
        }
    }

    document.getElementById('hill-plaintext').value = result;
}

// ENIGMA CIPHER
let enigmaKeyCount = 3;

function addEnigmaKey() {
    if (enigmaKeyCount >= 10) {
        showToast('Maksimal 10 kunci!', 'error');
        return;
    }

    const container = document.getElementById('enigma-keys');
    const div = document.createElement('div');
    div.className = 'key-item';
    div.innerHTML = `
        <div class="key-label">K${enigmaKeyCount}</div>
        <input type="text" class="key-input" id="enigma-key-${enigmaKeyCount}" placeholder="Kunci ${enigmaKeyCount} (Contoh: QWERTY...)">
        <button class="btn btn-ghost btn-danger btn-sm" onclick="removeEnigmaKey(this)">
            <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 0.9rem; height: 0.9rem;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></span>
        </button>
    `;
    container.appendChild(div);
    enigmaKeyCount++;
}

function removeEnigmaKey(btn) {
    if (enigmaKeyCount <= 1) {
        showToast('Minimal harus ada 1 kunci!', 'error');
        return;
    }
    btn.closest('.key-item').remove();
    enigmaKeyCount--;
    document.querySelectorAll('#enigma-keys .key-item').forEach((item, idx) => {
        item.querySelector('.key-label').textContent = `K${idx}`;
        item.querySelector('.key-input').id = `enigma-key-${idx}`;
        item.querySelector('.key-input').placeholder = `Kunci ${idx} (Contoh: QWERTY...)`;
    });
}

function getEnigmaKeys() {
    const keys = [];
    for (let i = 0; i < enigmaKeyCount; i++) {
        const key = document.getElementById(`enigma-key-${i}`)?.value || '';
        const cleanKey = cleanText(key);
        if (cleanKey) keys.push(cleanKey);
    }
    return keys.length > 0 ? keys : [ALPHABET];
}

function enigmaEncrypt() {
    const keys = getEnigmaKeys();
    const initialPos = parseInt(document.getElementById('enigma-initial-pos').value) || 0;
    const plaintext = cleanText(document.getElementById('enigma-plaintext').value);

    if (keys.some(k => k.length === 0)) {
        showToast('Kunci tidak boleh kosong!', 'error');
        return;
    }

    let result = '';

    for (let i = 0; i < plaintext.length; i++) {
        const char = plaintext[i];
        const alphabetIndex = ALPHABET.indexOf(char);

        if (alphabetIndex !== -1) {
            const currentKeyIndex = (i + initialPos) % keys.length;
            const currentKey = keys[currentKeyIndex];

            if (alphabetIndex < currentKey.length) {
                result += currentKey[alphabetIndex];
            } else {
                result += char;
            }
        }
    }

    const finalPos = (plaintext.length + initialPos) % keys.length;
    document.getElementById('enigma-final-pos').textContent = finalPos;
    document.getElementById('enigma-result').value = formatInGroups(result);
}

function enigmaDecrypt() {
    const keys = getEnigmaKeys();
    const initialPos = parseInt(document.getElementById('enigma-initial-pos').value) || 0;
    const ciphertext = cleanText(document.getElementById('enigma-result').value);

    if (keys.some(k => k.length === 0)) {
        showToast('Kunci tidak boleh kosong!', 'error');
        return;
    }

    let result = '';

    for (let i = 0; i < ciphertext.length; i++) {
        const char = ciphertext[i];
        const currentKeyIndex = (i + initialPos) % keys.length;
        const currentKey = keys[currentKeyIndex];

        const keyIndex = currentKey.indexOf(char);

        if (keyIndex !== -1 && keyIndex < ALPHABET.length) {
            result += ALPHABET[keyIndex];
        } else {
            result += char;
        }
    }

    const finalPos = (ciphertext.length + initialPos) % keys.length;
    document.getElementById('enigma-final-pos').textContent = finalPos;
    document.getElementById('enigma-plaintext').value = result;
}