// INITIAL SETUP
window.onload = () => {
    setTimeout(() => {
        document.getElementById('splash-screen').classList.add('hidden');
        document.getElementById('app-container').classList.remove('hidden');
        loadProfile();
        renderAllHistory();
        renderNotes();
        renderSavedProdLists();
    }, 1500);
};

function showSec(id) {
    document.querySelectorAll('.app-section').forEach(s => s.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
    if(id === 'sales') renderAllHistory();
}

// 1. PROFILE LOGIC
function toggleEdit(s) {
    document.getElementById('p-view').classList.toggle('hidden', s);
    document.getElementById('p-edit').classList.toggle('hidden', !s);
}

function saveProfile() {
    let p = {
        n: document.getElementById('ed-name').value || "Madhav Pandey",
        s: document.getElementById('ed-shop').value || "Radhika General Store",
        e: document.getElementById('ed-email').value || "Not Set",
        m: document.getElementById('ed-mobile').value || "Not Set",
        g: document.getElementById('ed-gst').value || "Not Set",
        a: document.getElementById('ed-address').value || "Not Set"
    };
    localStorage.setItem('apex_p_v5', JSON.stringify(p));
    loadProfile();
    toggleEdit(false);
}

function loadProfile() {
    let p = JSON.parse(localStorage.getItem('apex_p_v5') || '{"n":"Madhav Pandey","s":"Radhika General Store"}');
    document.getElementById('home-name').innerText = p.n;
    document.getElementById('home-shop').innerText = "Owner of " + p.s;
    document.getElementById('v-name').innerText = p.n;
    document.getElementById('v-shop').innerText = p.s;
    document.getElementById('v-email').innerText = "📧 Email: " + (p.e || "Not Set");
    document.getElementById('v-mobile').innerText = "📞 Mobile: " + (p.m || "Not Set");
    document.getElementById('v-gst').innerText = "💎 GST: " + (p.g || "Not Set");
    document.getElementById('v-address').innerText = "📍 Address: " + (p.a || "Not Set");

    let img = localStorage.getItem('apex_img') || 'https://via.placeholder.com/150';
    document.getElementById('dash-photo').src = img;
    document.getElementById('profile-img').src = img;
}

function handleImg(input) {
    let r = new FileReader();
    r.onload = (e) => { localStorage.setItem('apex_img', e.target.result); loadProfile(); };
    r.readAsDataURL(input.files[0]);
}

// 2. CALCULATOR & SALES HISTORY
let currentTotal = 0;
function addToCalc() {
    let v = parseFloat(document.getElementById('calc-input').value);
    if(!v) return;
    currentTotal += v;
    document.getElementById('grand-total').innerText = currentTotal;
    let d = document.createElement('div');
    d.className = "glass-card"; d.style.padding = "10px"; d.innerText = "₹ " + v;
    document.getElementById('calc-temp-list').prepend(d);
    document.getElementById('calc-input').value = "";
}

function openSaveModal() { if(currentTotal > 0) document.getElementById('save-modal').classList.remove('hidden'); }
function closeModal() { document.getElementById('save-modal').classList.add('hidden'); }

function confirmSave() {
    let h = JSON.parse(localStorage.getItem('apex_h_v5') || '[]');
    h.unshift({ n: document.getElementById('c-name').value || "Guest", s: document.getElementById('p-status').value, a: currentTotal, d: new Date().toLocaleDateString() });
    localStorage.setItem('apex_h_v5', JSON.stringify(h));
    currentTotal = 0; document.getElementById('grand-total').innerText = "0";
    document.getElementById('calc-temp-list').innerHTML = "";
    closeModal();
    renderAllHistory();
}

function renderAllHistory() {
    let h = JSON.parse(localStorage.getItem('apex_h_v5') || '[]');
    let html = h.map(x => `<div class="glass-card"><strong>${x.n}</strong> - ₹${x.a} (${x.s})<br><small>${x.d}</small></div>`).join('');
    document.getElementById('history-container').innerHTML = html;
    document.getElementById('sales-history-display').innerHTML = html;
    
    let paid = h.filter(x => x.s === 'Paid').reduce((a, b) => a + b.a, 0);
    let udhar = h.filter(x => x.s === 'Udhar').reduce((a, b) => a + b.a, 0);
    document.getElementById('stat-paid').innerText = paid;
    document.getElementById('stat-udhar').innerText = udhar;
    calcTarget();
}

// 3. PRODUCT LIST LOGIC (FIXED)
let tempTable = [];
function addItemToTable() {
    let n = document.getElementById('p-name').value;
    let q = parseFloat(document.getElementById('p-qty').value);
    let p = parseFloat(document.getElementById('p-price').value) || 0;
    if(!n || !q) return;
    tempTable.push({ n, q, t: q * p });
    renderTableUI();
    document.getElementById('p-name').value = '';
    document.getElementById('p-qty').value = '';
    document.getElementById('p-price').value = '';
}

function renderTableUI() {
    document.getElementById('table-body').innerHTML = tempTable.map(i => `<div class="t-row"><span>${i.n}</span><span>${i.q}</span><span>${i.t}</span></div>`).join('');
    document.getElementById('p-grand-total').innerText = tempTable.reduce((s, x) => s + x.t, 0);
}

function saveProductList() {
    if(tempTable.length === 0) return;
    let saved = JSON.parse(localStorage.getItem('apex_prod_v5') || '[]');
    saved.unshift({ id: Date.now(), date: new Date().toLocaleDateString(), items: [...tempTable], total: document.getElementById('p-grand-total').innerText });
    localStorage.setItem('apex_prod_v5', JSON.stringify(saved));
    tempTable = []; renderTableUI(); renderSavedProdLists();
    alert("List Saved!");
}

function renderSavedProdLists() {
    let saved = JSON.parse(localStorage.getItem('apex_prod_v5') || '[]');
    document.getElementById('saved-lists-display').innerHTML = saved.map(l => `<div class="glass-card" id="pdf-${l.id}"><strong>${l.date}</strong> (Total: ₹${l.total}) <button onclick="expPDF('pdf-${l.id}')" class="outline-btn">PDF</button></div>`).join('');
}

// 4. NOTES & TABS
function saveNote() {
    let n = JSON.parse(localStorage.getItem('apex_n_v5') || '[]');
    n.unshift({ t: document.getElementById('note-title').value, b: document.getElementById('note-body').value });
    localStorage.setItem('apex_n_v5', JSON.stringify(n));
    renderNotes();
}
function renderNotes() {
    let n = JSON.parse(localStorage.getItem('apex_n_v5') || '[]');
    document.getElementById('notes-display').innerHTML = n.map(x => `<div class="glass-card"><h4>${x.t}</h4><p>${x.b}</p></div>`).join('');
}

function switchTab(show, hide, btn) {
    document.getElementById(show).classList.remove('hidden');
    document.getElementById(hide).classList.add('hidden');
    btn.parentElement.querySelectorAll('.t-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function calcTarget() {
    let p = parseFloat(document.getElementById('stat-paid').innerText) || 0;
    let d = parseFloat(document.getElementById('t-daily').value) || 0;
    let m = parseFloat(document.getElementById('t-monthly').value) || 0;
    document.getElementById('d-rem').innerText = Math.max(0, d - p);
    document.getElementById('m-rem').innerText = Math.max(0, m - p);
}

function expPDF(id) { html2pdf().from(document.getElementById(id)).save(); }
function clearAll() { if(confirm("Wipe all data?")) { localStorage.clear(); location.reload(); } }
