// ================= STATE & STORAGE =================
const DEFAULT_STATE = {
    onboarded: false,
    targetCal: 2000,
    bmr: 1650,
    tdee: 2000,
    goal: 'maintain',
    targetPro: 150,
    targetCarb: 200,
    targetFat: 67,
    geminiApiKey: '',
    foods: [],
    workouts: [],
    profile: {
        name: 'Pejuang Sehat',
        gender: 'male',
        age: 23,
        height: 170,
        weight: 68,
        activity: 1.55,
        goal: 'maintain'
    }
};

let appState = loadState();
let activeMuscle = 'Semua';
let activeEquipment = 'Semua Alat';

function loadState() {
    try {
        const saved = localStorage.getItem('gerakin_state_v1');
        if (saved) return { ...DEFAULT_STATE, ...JSON.parse(saved) };
    } catch (e) {
        console.error("Gagal membaca localStorage:", e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveState() {
    try {
        localStorage.setItem('gerakin_state_v1', JSON.stringify(appState));
    } catch (e) {
        console.error("Gagal menyimpan ke localStorage:", e);
    }
    if (typeof window.syncStateToCloud === 'function') {
        window.syncStateToCloud(appState);
    }
}

// ================= CORE UI & NAVIGATION =================
function showToast(msg, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    const colorClass = type === 'error'
        ? 'bg-rose-600 text-white border-rose-500'
        : 'bg-slate-900 text-white border-lime-400/50';
    toast.className = `pointer-events-auto px-4 py-2.5 rounded-xl border text-xs font-bold shadow-xl fade-in ${colorClass}`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.25s ease';
        setTimeout(() => toast.remove(), 250);
    }, 2600);
}

function setGreeting() {
    const el = document.getElementById('greeting-time');
    if (!el) return;
    const hour = new Date().getHours();
    let sapa = 'Halo';
    if (hour >= 4 && hour < 11) sapa = 'Selamat Pagi';
    else if (hour >= 11 && hour < 15) sapa = 'Selamat Siang';
    else if (hour >= 15 && hour < 18) sapa = 'Selamat Sore';
    else sapa = 'Selamat Malam';
    const name = appState.profile?.name || 'Pejuang Sehat';
    el.textContent = `${sapa}, ${name}! 👋`;
}

function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(sec => sec.classList.add('hidden'));
    const target = document.getElementById(`tab-${tabName}`);
    if (target) target.classList.remove('hidden');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        const isActive = btn.dataset.tab === tabName;
        btn.className = `nav-btn w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
            isActive
                ? 'bg-lime-400/20 text-lime-700 border border-lime-400/40'
                : 'text-slate-600 hover:bg-slate-100 border border-transparent'
        }`;
    });

    document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
        const isActive = btn.dataset.tab === tabName;
        btn.className = `mobile-nav-btn flex flex-col items-center gap-0.5 py-1.5 rounded-xl text-[10px] transition-all ${
            isActive ? 'font-bold text-lime-700 bg-lime-100' : 'font-semibold text-slate-500'
        }`;
    });

    const badge = document.getElementById('mobile-header-badge');
    const labels = {
        beranda: 'Beranda',
        kalori: 'Kalori & Makan',
        gym: 'Panduan Gym',
        diet: 'Metode Diet',
        profil: 'Profil Saya'
    };
    if (badge) badge.textContent = labels[tabName] || 'Beranda';

    if (tabName === 'gym') {
        renderMuscleFilters();
        renderEquipmentFilters();
        renderExercises();
    } else if (tabName === 'diet') {
        renderDietCards();
    } else if (tabName === 'kalori') {
        populateQuickFoodSelect();
        renderQuickChecklist();
        renderFoodLog();
        renderWorkoutLog();
    } else if (tabName === 'profil') {
        populateProfileView();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openScienceModal() {
    const modal = document.getElementById('science-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeScienceModal() {
    const modal = document.getElementById('science-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

// ================= PROFILE & CALORIE CALCULATIONS =================
function computeNutrition({ gender, age, height, weight, activity, goal }) {
    const bmr = gender === 'male'
        ? (10 * weight) + (6.25 * height) - (5 * age) + 5
        : (10 * weight) + (6.25 * height) - (5 * age) - 161;
    const tdee = bmr * activity;
    let targetCal = tdee;
    if (goal === 'cut') targetCal = tdee - 400;
    else if (goal === 'bulk') targetCal = tdee + 350;

    const minFloor = gender === 'male' ? 1500 : 1200;
    targetCal = Math.max(minFloor, Math.round(targetCal));

    const targetPro = Math.round(weight * 1.8);
    const targetFat = Math.round((targetCal * 0.25) / 9);
    const targetCarb = Math.max(0, Math.round((targetCal - (targetPro * 4) - (targetFat * 9)) / 4));

    return {
        bmr: Math.round(bmr),
        tdee: Math.round(tdee),
        targetCal,
        targetPro,
        targetCarb,
        targetFat
    };
}

function populateCalcForm() {
    const p = appState.profile || DEFAULT_STATE.profile;
    const genderEl = document.querySelector(`input[name="gender"][value="${p.gender}"]`);
    if (genderEl) genderEl.checked = true;
    const ageEl = document.getElementById('calc-age');
    const heightEl = document.getElementById('calc-height');
    const weightEl = document.getElementById('calc-weight');
    const actEl = document.getElementById('calc-activity');
    const goalEl = document.getElementById('calc-goal');
    if (ageEl) ageEl.value = p.age;
    if (heightEl) heightEl.value = p.height;
    if (weightEl) weightEl.value = p.weight;
    if (actEl) actEl.value = String(p.activity);
    if (goalEl) goalEl.value = p.goal || appState.goal || 'maintain';

    const resBmr = document.getElementById('res-bmr');
    const resTdee = document.getElementById('res-tdee');
    const resTarget = document.getElementById('res-target');
    if (resBmr) resBmr.textContent = `${appState.bmr} kkal`;
    if (resTdee) resTdee.textContent = `${appState.tdee} kkal`;
    if (resTarget) resTarget.textContent = `${appState.targetCal} kkal`;
}

function calculateCalories(e) {
    e.preventDefault();
    const gender = document.querySelector('input[name="gender"]:checked')?.value || 'male';
    const age = parseInt(document.getElementById('calc-age').value, 10) || 23;
    const height = parseFloat(document.getElementById('calc-height').value) || 170;
    const weight = parseFloat(document.getElementById('calc-weight').value) || 68;
    const activity = parseFloat(document.getElementById('calc-activity').value) || 1.55;
    const goal = document.getElementById('calc-goal').value || 'maintain';

    const res = computeNutrition({ gender, age, height, weight, activity, goal });
    appState.profile = { ...appState.profile, gender, age, height, weight, activity, goal };
    appState.goal = goal;
    Object.assign(appState, res);

    saveState();
    populateCalcForm();
    populateProfileView();
    updateDashboard();
    showToast(`Target kalori disimpan: ${res.targetCal} kkal/hari!`);
}

function populateProfileView() {
    const p = appState.profile || DEFAULT_STATE.profile;
    const name = p.name || 'Pejuang Sehat';
    const avatar = document.getElementById('profile-avatar');
    const dispName = document.getElementById('profile-display-name');
    const dispMeta = document.getElementById('profile-display-meta');
    if (avatar) avatar.textContent = name.charAt(0).toUpperCase();
    if (dispName) dispName.textContent = name;
    if (dispMeta) dispMeta.textContent = `${p.weight} kg • ${p.height} cm • ${p.age} tahun`;

    const hMeter = (p.height || 170) / 100;
    const bmi = p.weight / (hMeter * hMeter);
    const bmiVal = document.getElementById('prof-bmi-val');
    const bmiCat = document.getElementById('prof-bmi-cat');
    const bmiMarker = document.getElementById('prof-bmi-marker');
    if (bmiVal) bmiVal.textContent = bmi.toFixed(1);

    let cat = 'Ideal', pct = 42, badgeCls = 'bg-lime-100 text-lime-800';
    if (bmi < 18.5) { cat = 'Kurus'; pct = 12; badgeCls = 'bg-sky-100 text-sky-800'; }
    else if (bmi < 25) { cat = 'Ideal'; pct = 17.5 + ((bmi - 18.5) / 6.5) * 32.5; badgeCls = 'bg-lime-100 text-lime-800'; }
    else if (bmi < 30) { cat = 'Berlebih'; pct = 50 + ((bmi - 25) / 5) * 25; badgeCls = 'bg-amber-100 text-amber-800'; }
    else { cat = 'Obesitas'; pct = Math.min(96, 75 + ((bmi - 30) / 10) * 25); badgeCls = 'bg-rose-100 text-rose-800'; }

    if (bmiCat) {
        bmiCat.textContent = cat;
        bmiCat.className = `text-xs font-bold px-2.5 py-1 rounded-full ${badgeCls}`;
    }
    if (bmiMarker) bmiMarker.style.left = `${pct}%`;

    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setText('prof-bmr-val', `${appState.bmr} kkal`);
    setText('prof-tdee-val', `${appState.tdee} kkal`);
    setText('prof-target-val', `${appState.targetCal} kkal`);
    setText('prof-pro-val', `${appState.targetPro}g`);
    setText('prof-carb-val', `${appState.targetCarb}g`);
    setText('prof-fat-val', `${appState.targetFat}g`);

    const profName = document.getElementById('prof-name');
    const profAge = document.getElementById('prof-age');
    const profHeight = document.getElementById('prof-height');
    const profWeight = document.getElementById('prof-weight');
    const profActivity = document.getElementById('prof-activity');
    const profGoal = document.getElementById('prof-goal');
    const profGender = document.querySelector(`input[name="prof-gender"][value="${p.gender}"]`);
    if (profName) profName.value = name;
    if (profAge) profAge.value = p.age;
    if (profHeight) profHeight.value = p.height;
    if (profWeight) profWeight.value = p.weight;
    if (profActivity) profActivity.value = String(p.activity);
    if (profGoal) profGoal.value = p.goal || appState.goal || 'maintain';
    if (profGender) profGender.checked = true;
}

function saveProfileForm(e) {
    e.preventDefault();
    const name = document.getElementById('prof-name').value.trim() || 'Pejuang Sehat';
    const gender = document.querySelector('input[name="prof-gender"]:checked')?.value || 'male';
    const age = parseInt(document.getElementById('prof-age').value, 10) || 23;
    const height = parseFloat(document.getElementById('prof-height').value) || 170;
    const weight = parseFloat(document.getElementById('prof-weight').value) || 68;
    const activity = parseFloat(document.getElementById('prof-activity').value) || 1.55;
    const goal = document.getElementById('prof-goal').value || 'maintain';

    const res = computeNutrition({ gender, age, height, weight, activity, goal });
    appState.profile = { name, gender, age, height, weight, activity, goal };
    appState.goal = goal;
    Object.assign(appState, res);

    saveState();
    setGreeting();
    populateCalcForm();
    populateProfileView();
    updateDashboard();
    showToast('Profil & target kalori berhasil diperbarui!');
}

function submitOnboarding(e) {
    e.preventDefault();
    const name = document.getElementById('ob-name').value.trim() || 'Pejuang Sehat';
    const gender = document.querySelector('input[name="ob-gender"]:checked')?.value || 'male';
    const age = parseInt(document.getElementById('ob-age').value, 10) || 23;
    const height = parseFloat(document.getElementById('ob-height').value) || 170;
    const weight = parseFloat(document.getElementById('ob-weight').value) || 68;
    const activity = parseFloat(document.getElementById('ob-activity').value) || 1.55;
    const goal = document.getElementById('ob-goal').value || 'maintain';

    const res = computeNutrition({ gender, age, height, weight, activity, goal });
    appState.onboarded = true;
    appState.profile = { name, gender, age, height, weight, activity, goal };
    appState.goal = goal;
    Object.assign(appState, res);

    saveState();
    const obModal = document.getElementById('onboarding-modal');
    if (obModal) { obModal.classList.add('hidden'); obModal.classList.remove('flex'); }
    setGreeting();
    populateCalcForm();
    populateProfileView();
    updateDashboard();
    showToast(`Selamat datang, ${name}! Target harianmu ${res.targetCal} kkal.`);
}

// ================= FOOD LOG & DASHBOARD =================
const FALLBACK_FOODS = [
    { name: "Nasi Putih (1 centong / 100g)", cal: 130, pro: 2.7, carb: 28, fat: 0.3 },
    { name: "Dada Ayam Bakar/Rebus (100g)", cal: 165, pro: 31, carb: 0, fat: 3.6 },
    { name: "Telur Rebus (1 butir)", cal: 78, pro: 6.3, carb: 0.6, fat: 5.3 },
    { name: "Tempe Goreng / Bacem (2 potong)", cal: 160, pro: 9, carb: 10, fat: 9 },
    { name: "Tahu Rebus / Kukus (2 potong)", cal: 80, pro: 8, carb: 2, fat: 4.5 },
    { name: "Ikan Kembung Bakar (1 ekor)", cal: 170, pro: 22, carb: 0, fat: 9 },
    { name: "Sayur Bening / Tumis Sayur", cal: 55, pro: 2.5, carb: 7, fat: 2 },
    { name: "Sambal (1 sdm)", cal: 25, pro: 0.5, carb: 3, fat: 1.5 },
    { name: "Pisang Ambon (1 buah sedang)", cal: 105, pro: 1.3, carb: 27, fat: 0.4 },
    { name: "Kopi Susu Gula Aren (1 cup)", cal: 180, pro: 3, carb: 24, fat: 8 }
];

function getFoodsList() {
    if (typeof indonesianFoods !== 'undefined' && Array.isArray(indonesianFoods) && indonesianFoods.length > 0) {
        return indonesianFoods;
    }
    return FALLBACK_FOODS;
}

function populateQuickFoodSelect() {
    const sel = document.getElementById('quick-food-select');
    const manualSel = document.getElementById('manual-food-preset');
    const foods = getFoodsList();
    if (sel) {
        sel.innerHTML = foods.map((f, i) =>
            `<option value="${i}">${f.name} — ${f.cal} kkal</option>`
        ).join('');
    }
    if (manualSel) {
        manualSel.innerHTML = `<option value="">— Ketik sendiri / Pilih makanan —</option>` +
            foods.map((f, i) => `<option value="${i}">${f.name}</option>`).join('');
    }
}

function updateManualFoodAutoCalc() {
    const sel = document.getElementById('manual-food-preset');
    const qtyEl = document.getElementById('manual-food-qty');
    if (!sel || !qtyEl) return;

    const idx = sel.value;
    if (idx === '') return;

    const food = getFoodsList()[parseInt(idx, 10)];
    if (!food) return;

    const qty = Math.max(0.25, parseFloat(qtyEl.value) || 1);
    document.getElementById('food-name').value = qty === 1 ? food.name : `${food.name} (×${qty})`;
    document.getElementById('food-cal').value = Math.round(food.cal * qty);
    document.getElementById('food-pro').value = Number((food.pro * qty).toFixed(1));
    document.getElementById('food-carb').value = Number((food.carb * qty).toFixed(1));
    document.getElementById('food-fat').value = Number((food.fat * qty).toFixed(1));
}

async function estimateManualFoodWithAI() {
    const nameInput = document.getElementById('food-name');
    const qtyEl = document.getElementById('manual-food-qty');
    const btn = document.getElementById('btn-auto-estimate-manual');
    const foodName = nameInput?.value.trim() || '';
    const qty = Math.max(0.25, parseFloat(qtyEl?.value) || 1);

    if (!foodName) {
        showToast('Ketik nama makanannya dulu ya bre!', 'error');
        nameInput?.focus();
        return;
    }

    const apiKey = (localStorage.getItem('gerakin_gemini_key') || appState.geminiApiKey || '').trim();
    if (!apiKey) {
        showToast('Isi API Key Gemini dulu di menu Scan Foto Makanan di atas!', 'error');
        return;
    }

    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Menghitung...';

    try {
        const prompt = `Estimasi nutrisi makanan Indonesia/umum ini: "${foodName}" sebanyak ${qty} porsi standar. Kembalikan JSON saja tanpa markdown dengan format: {"calories":angka,"protein":angka,"carbs":angka,"fat":angka}.`;
        const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.5-flash'];
        let res = null;

        for (const model of modelsToTry) {
            res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { responseMimeType: 'application/json' }
                })
            });
            if (res.ok) break;
            if (res.status !== 503 && res.status !== 404) break;
        }

        if (!res || !res.ok) throw new Error(`Status ${res?.status || 'Error'}`);

        const data = await res.json();
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
        const parsed = JSON.parse(rawText);

        document.getElementById('food-cal').value = Math.round(parsed.calories || 0);
        document.getElementById('food-pro').value = Number((parsed.protein || 0).toFixed(1));
        document.getElementById('food-carb').value = Number((parsed.carbs || 0).toFixed(1));
        document.getElementById('food-fat').value = Number((parsed.fat || 0).toFixed(1));
        showToast(`Kalori "${foodName}" (×${qty}) berhasil dihitung otomatis!`);
    } catch (err) {
        console.error('Manual AI estimate error:', err);
        showToast('Gagal menghitung otomatis, coba lagi sebentar lagi ya.', 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = originalText;
    }
}

function addQuickFood() {
    const sel = document.getElementById('quick-food-select');
    const idx = parseInt(sel ? sel.value : '0', 10);
    const list = getFoodsList();
    const food = list[idx];
    if (!food) return;
    appState.foods.unshift({ id: Date.now(), ...food });
    saveState();
    renderFoodLog();
    updateDashboard();
    showToast(`${food.name} ditambahkan!`);
}

function addManualFood(e) {
    e.preventDefault();
    const name = document.getElementById('food-name').value.trim();
    const cal = parseFloat(document.getElementById('food-cal').value) || 0;
    const pro = parseFloat(document.getElementById('food-pro').value) || 0;
    const carb = parseFloat(document.getElementById('food-carb').value) || 0;
    const fat = parseFloat(document.getElementById('food-fat').value) || 0;
    if (!name) return;
    appState.foods.unshift({ id: Date.now(), name, cal, pro, carb, fat });
    saveState();
    e.target.reset();
    renderFoodLog();
    updateDashboard();
    showToast(`${name} ditambahkan!`);
}

function deleteFood(id) {
    appState.foods = appState.foods.filter(f => f.id !== id);
    saveState();
    renderFoodLog();
    updateDashboard();
    showToast('Makanan dihapus dari jurnal.');
}

function resetDailyFood() {
    appState.foods = [];
    appState.workouts = [];
    saveState();
    renderFoodLog();
    renderWorkoutLog();
    updateDashboard();
    showToast('Jurnal makan & olahraga harian berhasil direset.');
}

// ================= WORKOUT / ACTIVITY LOG =================
const WORKOUT_TYPES = {
    walk: { name: 'Jalan Kaki Santai', met: 3.5, icon: '🚶' },
    brisk: { name: 'Jalan Cepat', met: 4.5, icon: '🏃‍♂️' },
    jog: { name: 'Jogging / Lari Ringan', met: 7.0, icon: '🏃' },
    run: { name: 'Lari Cepat', met: 9.8, icon: '⚡' },
    gym: { name: 'Latihan Beban / Gym', met: 5.0, icon: '🏋️' },
    hiit: { name: 'HIIT / Kardio Intens', met: 8.0, icon: '🔥' },
    cycle: { name: 'Bersepeda', met: 6.0, icon: '🚴' },
    swim: { name: 'Renang', met: 7.0, icon: '🏊' },
    badminton: { name: 'Badminton / Futsal', met: 6.5, icon: '🏸' }
};

function addWorkoutLog(e) {
    e.preventDefault();
    const typeKey = document.getElementById('workout-type')?.value || 'walk';
    const duration = Math.max(1, parseInt(document.getElementById('workout-duration')?.value, 10) || 30);
    const meta = WORKOUT_TYPES[typeKey] || WORKOUT_TYPES.walk;
    const weight = appState.profile?.weight || 68;
    // Rumus standar kalori terbakar = MET * berat(kg) * durasi(jam)
    const burned = Math.round(meta.met * weight * (duration / 60));

    if (!Array.isArray(appState.workouts)) appState.workouts = [];
    appState.workouts.unshift({
        id: Date.now(),
        type: typeKey,
        name: meta.name,
        icon: meta.icon,
        duration,
        burned
    });
    saveState();
    renderWorkoutLog();
    updateDashboard();
    showToast(`${meta.icon} ${meta.name} (${duration} mnt) dicatat: -${burned} kkal!`);
}

function deleteWorkoutLog(id) {
    if (!Array.isArray(appState.workouts)) return;
    appState.workouts = appState.workouts.filter(w => w.id !== id);
    saveState();
    renderWorkoutLog();
    updateDashboard();
    showToast('Aktivitas olahraga dihapus.');
}

function renderWorkoutLog() {
    const list = document.getElementById('workout-log-list');
    const badge = document.getElementById('workout-total-badge');
    const workouts = Array.isArray(appState.workouts) ? appState.workouts : [];
    const totalBurned = workouts.reduce((sum, w) => sum + (Number(w.burned) || 0), 0);

    if (badge) badge.textContent = `${totalBurned} kkal terbakar`;
    if (!list) return;

    if (workouts.length === 0) {
        list.innerHTML = `<div class="text-center py-4 text-xs text-slate-400">Belum ada aktivitas olahraga yang dicatat hari ini.</div>`;
        return;
    }

    list.innerHTML = workouts.map(w => `
        <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-orange-50 border border-orange-200">
            <div class="min-w-0">
                <p class="text-xs font-bold text-slate-900 truncate">${w.icon || '🔥'} ${w.name}</p>
                <p class="text-[11px] text-slate-600 mt-0.5">
                    Durasi: <strong>${w.duration} menit</strong> • <span class="text-orange-700 font-bold">-${w.burned} kkal</span>
                </p>
            </div>
            <button onclick="deleteWorkoutLog(${w.id})" class="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors" title="Hapus">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
        </div>
    `).join('');
}

function renderFoodLog() {
    const list = document.getElementById('food-log-list');
    const badge = document.getElementById('food-count-badge');
    if (badge) badge.textContent = `${appState.foods.length} item`;
    if (!list) return;

    if (appState.foods.length === 0) {
        list.innerHTML = `<div class="text-center py-8 text-xs text-slate-400">Belum ada makanan yang dicatat hari ini. Yuk mulai catat!</div>`;
        return;
    }

    list.innerHTML = appState.foods.map(f => `
        <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div class="min-w-0">
                <p class="text-xs font-bold text-slate-900 truncate">${f.name}</p>
                <p class="text-[11px] text-slate-500 mt-0.5">
                    <span class="text-lime-700 font-semibold">${Math.round(f.cal)} kkal</span> • P:${f.pro}g K:${f.carb}g L:${f.fat}g
                </p>
            </div>
            <button onclick="deleteFood(${f.id})" class="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors" title="Hapus">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
        </div>
    `).join('');
}

function updateDashboard() {
    const totals = appState.foods.reduce((acc, f) => {
        acc.cal += Number(f.cal) || 0;
        acc.pro += Number(f.pro) || 0;
        acc.carb += Number(f.carb) || 0;
        acc.fat += Number(f.fat) || 0;
        return acc;
    }, { cal: 0, pro: 0, carb: 0, fat: 0 });

    const workouts = Array.isArray(appState.workouts) ? appState.workouts : [];
    const totalBurned = workouts.reduce((sum, w) => sum + (Number(w.burned) || 0), 0);
    const netCal = Math.max(0, totals.cal - totalBurned);

    const target = appState.targetCal || 2000;
    const remaining = Math.round(target - netCal);
    const pct = Math.min(100, Math.round((netCal / target) * 100));
    const rawPct = Math.round((netCal / target) * 100);

    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setText('dash-consumed', Math.round(totals.cal));
    setText('dash-burned', `${Math.round(totalBurned)} kkal`);
    setText('dash-net-cal', `${Math.round(netCal)} kkal`);
    setText('dash-target', target);
    setText('dash-remaining', remaining >= 0 ? `${remaining} kkal` : `Over ${Math.abs(remaining)} kkal`);

    const bar = document.getElementById('dash-progress-bar');
    if (bar) {
        bar.style.width = `${pct}%`;
        bar.className = `h-full rounded-full transition-all duration-500 ${
            rawPct > 100 ? 'bg-rose-500' : rawPct >= 85 ? 'bg-amber-400' : 'bg-lime-400'
        }`;
    }

    const goalLabels = { cut: 'Cutting', maintain: 'Maintain', bulk: 'Bulking' };
    setText('dash-goal-badge', `Target: ${goalLabels[appState.goal] || 'Maintain'}`);
    setText('dash-status-text', appState.foods.length === 0
        ? 'Belum ada makanan yang dicatat hari ini.'
        : `${appState.foods.length} item makanan dicatat hari ini (${rawPct}% target).`);

    setText('dash-protein-cur', Math.round(totals.pro));
    setText('dash-protein-tgt', appState.targetPro);
    setText('dash-carbs-cur', Math.round(totals.carb));
    setText('dash-carbs-tgt', appState.targetCarb);
    setText('dash-fat-cur', Math.round(totals.fat));
    setText('dash-fat-tgt', appState.targetFat);

    const pBar = document.getElementById('dash-protein-bar');
    const cBar = document.getElementById('dash-carbs-bar');
    const fBar = document.getElementById('dash-fat-bar');
    if (pBar) pBar.style.width = `${Math.min(100, (totals.pro / (appState.targetPro || 1)) * 100)}%`;
    if (cBar) cBar.style.width = `${Math.min(100, (totals.carb / (appState.targetCarb || 1)) * 100)}%`;
    if (fBar) fBar.style.width = `${Math.min(100, (totals.fat / (appState.targetFat || 1)) * 100)}%`;

    // Rekomendasi pintar berdasarkan makro yang paling kurang
    const recEl = document.getElementById('dash-macro-rec-text');
    if (recEl) {
        const proRem = Math.max(0, Math.round((appState.targetPro || 1) - totals.pro));
        const carbRem = Math.max(0, Math.round((appState.targetCarb || 1) - totals.carb));
        const fatRem = Math.max(0, Math.round((appState.targetFat || 1) - totals.fat));

        const proPct = totals.pro / (appState.targetPro || 1);
        const carbPct = totals.carb / (appState.targetCarb || 1);
        const fatPct = totals.fat / (appState.targetFat || 1);

        if (appState.foods.length === 0) {
            recEl.innerHTML = 'Catat makananmu dulu untuk melihat saran pemenuhan <span class="font-semibold text-blue-700">protein</span>, <span class="font-semibold text-amber-700">karbo</span>, atau <span class="font-semibold text-rose-700">lemak</span>.';
        } else if (proPct >= 0.9 && carbPct >= 0.9 && fatPct >= 0.9) {
            recEl.innerHTML = '🎉 <strong class="text-lime-700">Mantap!</strong> Semua target makro hari ini sudah hampir/telah terpenuhi dengan baik.';
        } else {
            const gaps = [
                { key: 'Protein', rem: proRem, pct: proPct, cls: 'text-blue-700', foods: 'dada ayam, telur rebus, ikan kembung, tahu/tempe, atau whey protein' },
                { key: 'Karbohidrat', rem: carbRem, pct: carbPct, cls: 'text-amber-700', foods: 'nasi putih/merah, oatmeal, pisang, ubi, atau kentang rebus' },
                { key: 'Lemak', rem: fatRem, pct: fatPct, cls: 'text-rose-700', foods: 'alpukat, kacang-kacangan, kuning telur, atau minyak zaitun' }
            ].sort((a, b) => a.pct - b.pct);

            const top = gaps[0];
            recEl.innerHTML = `Kurang <strong class="${top.cls}">${top.rem}g ${top.key}</strong>. Coba tambah: ${top.foods}.`;
        }
    }

    let statusCls = 'bg-lime-50 border-lime-300 text-lime-900';
    let icon = '✅', title = 'Status Aman', desc = `Asupanmu masih aman, lanjutkan! Sisa kalori harianmu masih ${Math.max(0, remaining)} kkal (${Math.max(0, 100 - rawPct)}% tersisa).`;
    if (rawPct > 100) {
        statusCls = 'bg-rose-50 border-rose-300 text-rose-900';
        icon = '🚨';
        title = 'Peringatan: Kelebihan Kalori!';
        desc = `Asupan hari ini melewati target sebesar ${Math.abs(remaining)} kkal. Tenang, cukup jalan santai 20–30 menit atau sesuaikan porsi besok.`;
    } else if (rawPct >= 85) {
        statusCls = 'bg-amber-50 border-amber-300 text-amber-900';
        icon = '⚠️';
        title = 'Hati-hati: Mendekati Batas Kalori';
        desc = `Sisa kalori harianmu tinggal ${remaining} kkal lagi. Pilih camilan ringan rendah kalori kalau masih lapar.`;
    }

    const dashBanner = document.getElementById('dash-warning-banner');
    if (dashBanner) {
        dashBanner.className = `rounded-2xl p-4 border fade-in flex items-start gap-3 ${statusCls}`;
        setText('dash-warning-icon', icon);
        setText('dash-warning-title', title);
        setText('dash-warning-desc', desc);
    }
    const kalBanner = document.getElementById('kalori-warning-banner');
    if (kalBanner) {
        kalBanner.className = `rounded-2xl p-4 border fade-in flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${statusCls}`;
        setText('kalori-warning-icon', icon);
        setText('kalori-warning-title', title);
        setText('kalori-warning-desc', desc);
        setText('kalori-warning-pct', `${rawPct}%`);
    }
}

// ================= AI FOOD SCANNER & CHECKLIST =================
let selectedFoodImageBase64 = null;
let selectedFoodImageMime = 'image/jpeg';
const checklistState = {};

function loadSavedGeminiKey() {
    try {
        const key = (localStorage.getItem('gerakin_gemini_key') || appState.geminiApiKey || '').trim();
        if (key && !localStorage.getItem('gerakin_gemini_key')) {
            localStorage.setItem('gerakin_gemini_key', key);
        }
        const input = document.getElementById('gemini-api-key-input');
        const badge = document.getElementById('apikey-status-badge');
        if (input && key) input.value = key;
        if (badge) {
            badge.textContent = key ? 'Aktif' : 'Belum diisi';
            badge.className = `text-[10px] px-2 py-0.5 rounded-full font-semibold ${key ? 'bg-lime-100 text-lime-800' : 'bg-slate-100 text-slate-500'}`;
        }
    } catch (e) {}
}

function saveGeminiApiKey() {
    const key = document.getElementById('gemini-api-key-input')?.value.trim() || '';
    try { localStorage.setItem('gerakin_gemini_key', key); } catch (e) {}
    appState.geminiApiKey = key;
    saveState();
    loadSavedGeminiKey();
    showToast(key ? 'API Key Gemini disimpan & disinkron ke akun!' : 'API Key dikosongkan.');
}

function clearGeminiApiKey() {
    try { localStorage.removeItem('gerakin_gemini_key'); } catch (e) {}
    appState.geminiApiKey = '';
    saveState();
    const input = document.getElementById('gemini-api-key-input');
    if (input) input.value = '';
    loadSavedGeminiKey();
    showToast('API Key dihapus.');
}

function toggleApiKeyPanel() {
    const panel = document.getElementById('ai-apikey-panel');
    if (panel) panel.classList.toggle('hidden');
}

function handleFoodImageSelect(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    selectedFoodImageMime = file.type || 'image/jpeg';
    const reader = new FileReader();
    reader.onload = (ev) => {
        const dataUrl = ev.target.result;
        selectedFoodImageBase64 = String(dataUrl).split(',')[1];
        const img = document.getElementById('ai-food-preview');
        const ph = document.getElementById('ai-upload-placeholder');
        const btnAnalyze = document.getElementById('btn-analyze-food');
        const btnClear = document.getElementById('btn-clear-ai-img');
        if (img) { img.src = dataUrl; img.classList.remove('hidden'); }
        if (ph) ph.classList.add('hidden');
        if (btnAnalyze) btnAnalyze.disabled = false;
        if (btnClear) btnClear.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
}

function clearFoodImage() {
    selectedFoodImageBase64 = null;
    const input = document.getElementById('ai-food-input');
    const img = document.getElementById('ai-food-preview');
    const ph = document.getElementById('ai-upload-placeholder');
    const btnAnalyze = document.getElementById('btn-analyze-food');
    const btnClear = document.getElementById('btn-clear-ai-img');
    if (input) input.value = '';
    if (img) { img.src = ''; img.classList.add('hidden'); }
    if (ph) ph.classList.remove('hidden');
    if (btnAnalyze) btnAnalyze.disabled = true;
    if (btnClear) btnClear.classList.add('hidden');
    showAIState('idle');
}

function showAIState(state) {
    ['idle', 'loading', 'checklist', 'result'].forEach(s => {
        const el = document.getElementById(`ai-state-${s}`);
        if (el) el.classList.toggle('hidden', s !== state);
    });
}

function openQuickChecklistMode(noticeText) {
    const notice = document.getElementById('ai-checklist-notice');
    if (notice && noticeText) notice.textContent = noticeText;
    renderQuickChecklist();
    showAIState('checklist');
}

function renderQuickChecklist() {
    const container = document.getElementById('quick-checklist-items');
    if (!container) return;
    const foods = getFoodsList();
    container.innerHTML = foods.slice(0, 10).map((f, i) => {
        const qty = checklistState[i] || 0;
        return `
            <div class="p-2.5 rounded-xl bg-white border ${qty > 0 ? 'border-lime-500 ring-1 ring-lime-400/50' : 'border-slate-200'} flex items-center justify-between gap-2 text-xs shadow-sm">
                <div class="min-w-0">
                    <p class="font-semibold text-slate-900 truncate">${f.name}</p>
                    <p class="text-[10px] text-slate-500">${f.cal} kkal</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" onclick="adjustChecklistQty(${i}, -1)" class="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold">-</button>
                    <span class="w-4 text-center font-bold text-lime-700">${qty}</span>
                    <button type="button" onclick="adjustChecklistQty(${i}, 1)" class="w-6 h-6 rounded-lg bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold">+</button>
                </div>
            </div>
        `;
    }).join('');
    updateChecklistTotals();
}

function adjustChecklistQty(idx, delta) {
    checklistState[idx] = Math.max(0, (checklistState[idx] || 0) + delta);
    renderQuickChecklist();
}

function resetQuickChecklist() {
    Object.keys(checklistState).forEach(k => delete checklistState[k]);
    renderQuickChecklist();
}

function updateChecklistTotals() {
    let cal = 0, pro = 0, carb = 0, fat = 0;
    const foods = getFoodsList();
    Object.entries(checklistState).forEach(([idx, qty]) => {
        const f = foods[idx];
        if (!f || !qty) return;
        cal += f.cal * qty;
        pro += f.pro * qty;
        carb += f.carb * qty;
        fat += f.fat * qty;
    });
    const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setText('cl-total-cal', Math.round(cal));
    setText('cl-total-pro', pro.toFixed(1));
    setText('cl-total-carb', carb.toFixed(1));
    setText('cl-total-fat', fat.toFixed(1));
}

function addChecklistToLog() {
    let added = 0;
    const foods = getFoodsList();
    Object.entries(checklistState).forEach(([idx, qty]) => {
        const f = foods[idx];
        if (!f || !qty) return;
        appState.foods.unshift({
            id: Date.now() + Number(idx),
            name: `${f.name} (×${qty})`,
            cal: f.cal * qty,
            pro: Number((f.pro * qty).toFixed(1)),
            carb: Number((f.carb * qty).toFixed(1)),
            fat: Number((f.fat * qty).toFixed(1))
        });
        added++;
    });
    if (added === 0) {
        showToast('Pilih minimal 1 lauk dulu ya!', 'error');
        return;
    }
    saveState();
    renderFoodLog();
    updateDashboard();
    resetQuickChecklist();
    showToast(`${added} item berhasil masuk ke jurnal!`);
}

async function analyzeFoodWithAI() {
    if (!selectedFoodImageBase64) return;
    const apiKey = (localStorage.getItem('gerakin_gemini_key') || appState.geminiApiKey || '').trim();
    if (!apiKey) {
        openQuickChecklistMode('API Key Gemini belum diisi. Kamu tetap bisa langsung centang komponen makanan dari fotomu di bawah ini!');
        return;
    }

    showAIState('loading');
    try {
        const prompt = 'Analisis foto makanan ini (makanan Indonesia/umum). Kembalikan JSON saja tanpa markdown dengan format: {"name":"nama ringkas makanan","portion":"daftar komponen & estimasi porsi","calories":angka,"protein":angka,"carbs":angka,"fat":angka,"note":"tips singkat ahli gizi"}.';
        const modelsToTry = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.5-flash'];
        let res = null;
        let lastErrDetail = '';

        for (const model of modelsToTry) {
            res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{
                        parts: [
                            { text: prompt },
                            { inlineData: { mimeType: selectedFoodImageMime, data: selectedFoodImageBase64 } }
                        ]
                    }],
                    generationConfig: { responseMimeType: 'application/json' }
                })
            });

            if (res.ok) break;

            lastErrDetail = `Status ${res.status}`;
            try {
                const errJson = await res.json();
                if (errJson?.error?.message) lastErrDetail += `: ${errJson.error.message}`;
            } catch (_) {}

            // Hanya coba model cadangan jika server sibuk (503) atau model tidak ditemukan (404)
            if (res.status !== 503 && res.status !== 404) break;
        }

        if (!res || !res.ok) {
            throw new Error(lastErrDetail || 'Server AI sedang sibuk');
        }
        const data = await res.json();
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
        const parsed = JSON.parse(rawText);

        document.getElementById('ai-res-name').value = parsed.name || 'Makanan Scan AI';
        document.getElementById('ai-res-portion').textContent = parsed.portion || '-';
        document.getElementById('ai-res-cal').value = Math.round(parsed.calories || 0);
        document.getElementById('ai-res-pro').value = parsed.protein || 0;
        document.getElementById('ai-res-carb').value = parsed.carbs || 0;
        document.getElementById('ai-res-fat').value = parsed.fat || 0;
        document.getElementById('ai-res-note').textContent = parsed.note || 'Sesuaikan porsi jika perlu sebelum disimpan.';
        showAIState('result');
        showToast('Analisis foto selesai!');
    } catch (err) {
        console.error('AI Scan error:', err);
        openQuickChecklistMode(`Gagal memanggil AI (${err.message}). Jika muncul Status 403, pastikan API Key dibuat baru di aistudio.google.com/apikey tanpa pembatasan domain. Kamu tetap bisa hitung cepat pakai Checklist Porsi Indonesia di bawah ini!`);
    }
}

function addAIFoodToLog() {
    const name = document.getElementById('ai-res-name').value.trim() || 'Makanan Scan AI';
    const cal = parseFloat(document.getElementById('ai-res-cal').value) || 0;
    const pro = parseFloat(document.getElementById('ai-res-pro').value) || 0;
    const carb = parseFloat(document.getElementById('ai-res-carb').value) || 0;
    const fat = parseFloat(document.getElementById('ai-res-fat').value) || 0;

    appState.foods.unshift({ id: Date.now(), name: `${name} (AI)`, cal, pro, carb, fat });
    saveState();
    renderFoodLog();
    updateDashboard();
    showToast(`${name} berhasil masuk ke jurnal hari ini!`);
}

// ================= GYM GUIDE =================
const muscleGroups = ['Semua', 'Dada', 'Punggung', 'Kaki', 'Bahu', 'Lengan', 'Perut'];
const equipmentGroups = ['Semua Alat', 'Barbell', 'Dumbbell', 'Mesin/Cable', 'Bodyweight'];

const FALLBACK_EXERCISES = [
    {
        id: 1, name: "Push Up", group: "Dada", level: "Pemula",
        equipmentCat: "Bodyweight", equipment: "Tanpa Alat (Matras Opsional)",
        setup: "Cari area lantai yang rata dan tidak licin.",
        target: "Dada (Pectoralis), Bahu Depan, Trisep, Core",
        steps: [
            "Posisikan telapak tangan sedikit lebih lebar dari bahu di lantai.",
            "Luruskan badan dari kepala sampai tumit.",
            "Turunkan dada perlahan dengan siku menekuk sekitar 45 derajat.",
            "Dorong tubuh kembali ke posisi awal secara terkontrol."
        ],
        breathing: "Tarik napas saat turun, buang napas saat mendorong naik.",
        mistakes: "Siku terlalu melebar (90 derajat) dan punggung melengkung."
    },
    {
        id: 2, name: "Barbell Bench Press", group: "Dada", level: "Menengah",
        equipmentCat: "Barbell", equipment: "Flat Bench + Barbell",
        setup: "Atur tinggi rak barbel dan pastikan pengunci beban (collar) terpasang rapat.",
        target: "Dada Tengah, Trisep, Bahu Depan",
        steps: [
            "Berbaring di bangku datar, mata tepat di bawah barbel.",
            "Tarik bahu ke belakang dan ke bawah (retract scapula).",
            "Turunkan barbel perlahan ke tengah dada, lalu dorong ke atas."
        ],
        breathing: "Tarik napas saat turun, buang napas saat mendorong naik.",
        mistakes: "Memantulkan barbel di dada dan mengangkat pinggul dari bangku."
    },
    {
        id: 4, name: "Lat Pulldown", group: "Punggung", level: "Pemula",
        equipmentCat: "Mesin/Cable", equipment: "Lat Pulldown Machine",
        setup: "Atur bantalan paha agar menekan paha dengan pas.",
        target: "Sayap Punggung (Lats), Biseps",
        steps: [
            "Pegang bar sedikit lebih lebar dari bahu.",
            "Tarik bar ke arah dada atas sambil membusungkan dada.",
            "Kembalikan bar ke atas secara perlahan."
        ],
        breathing: "Buang napas saat menarik, tarik napas saat kembali ke atas.",
        mistakes: "Mengayunkan badan terlalu jauh ke belakang."
    },
    {
        id: 7, name: "Bodyweight / Barbell Squat", group: "Kaki", level: "Pemula",
        equipmentCat: "Barbell", equipment: "Squat Rack + Barbell / Tanpa Alat",
        setup: "Kaki selebar bahu, jari kaki sedikit menghadap ke luar.",
        target: "Paha Depan (Quadriceps), Bokong (Glutes), Core",
        steps: [
            "Jaga dada tetap tegak, dorong pinggul ke belakang seperti mau duduk.",
            "Turun hingga paha sejajar lantai.",
            "Dorong kembali ke atas melalui tumit."
        ],
        breathing: "Tarik napas saat turun, buang napas saat berdiri kembali.",
        mistakes: "Lutut masuk ke dalam (knee valgus) dan tumit terangkat."
    },
    {
        id: 10, name: "Dumbbell Shoulder Press", group: "Bahu", level: "Pemula",
        equipmentCat: "Dumbbell", equipment: "Adjustable Bench + Dumbbell",
        setup: "Atur sandaran bangku hampir tegak (80–85 derajat).",
        target: "Bahu Depan & Samping, Trisep",
        steps: [
            "Duduk tegak, pegang dumbbell sejajar telinga.",
            "Dorong lurus ke atas hingga lengan hampir lurus.",
            "Turunkan perlahan kembali ke posisi semula."
        ],
        breathing: "Buang napas saat mendorong naik, tarik napas saat turun.",
        mistakes: "Punggung bawah terlalu melengkung ke depan."
    },
    {
        id: 12, name: "Dumbbell Bicep Curl", group: "Lengan", level: "Pemula",
        equipmentCat: "Dumbbell", equipment: "Sepasang Dumbbell",
        setup: "Berdiri tegak di depan cermin agar siku mudah dikontrol.",
        target: "Lengan Depan (Biceps)",
        steps: [
            "Kunci siku tetap menempel di samping badan.",
            "Angkat dumbbell ke arah bahu, rasakan kontraksi biseps.",
            "Turunkan perlahan kembali ke posisi awal."
        ],
        breathing: "Buang napas saat mengangkat, tarik napas saat turun.",
        mistakes: "Mengayunkan punggung/pinggul untuk membantu beban."
    },
    {
        id: 14, name: "Plank", group: "Perut", level: "Pemula",
        equipmentCat: "Bodyweight", equipment: "Matras Yoga / Lantai",
        setup: "Gelar matras agar siku nyaman menahan beban.",
        target: "Otot Perut Dalam (Core), Punggung Bawah",
        steps: [
            "Posisikan siku tepat di bawah bahu.",
            "Luruskan kaki dan kencangkan perut serta bokong.",
            "Tahan posisi lurus selama 30–60 detik."
        ],
        breathing: "Bernapaslah dengan teratur, jangan menahan napas.",
        mistakes: "Pinggul melorot ke bawah atau naik terlalu tinggi."
    }
];

function getExercisesList() {
    if (typeof exercisesData !== 'undefined' && Array.isArray(exercisesData) && exercisesData.length > 0) {
        return exercisesData;
    }
    return FALLBACK_EXERCISES;
}

function renderMuscleFilters() {
    const container = document.getElementById('muscle-filters');
    if (!container) return;
    container.innerHTML = muscleGroups.map(g => {
        const isActive = g === activeMuscle;
        const cls = isActive
            ? 'bg-lime-400 text-slate-950 font-bold border-lime-400 shadow-sm'
            : 'bg-white text-slate-700 font-semibold border-slate-200 hover:border-lime-400';
        return `<button onclick="filterMuscle('${g}')" class="shrink-0 px-3.5 py-2 rounded-xl border text-xs transition-all ${cls}">${g}</button>`;
    }).join('');
}

function renderEquipmentFilters() {
    const container = document.getElementById('equipment-filters');
    if (!container) return;
    container.innerHTML = equipmentGroups.map(eq => {
        const isActive = eq === activeEquipment;
        const cls = isActive
            ? 'bg-lime-100 text-lime-800 font-bold border-lime-400'
            : 'bg-white text-slate-600 font-semibold border-slate-200 hover:border-slate-300';
        return `<button onclick="filterEquipment('${eq}')" class="shrink-0 px-3.5 py-1.5 rounded-xl border text-xs transition-all ${cls}">${eq}</button>`;
    }).join('');
}

function filterMuscle(group) {
    activeMuscle = group;
    renderMuscleFilters();
    renderExercises();
}

function filterEquipment(eq) {
    activeEquipment = eq;
    renderEquipmentFilters();
    renderExercises();
}

function renderExercises() {
    const grid = document.getElementById('exercise-grid');
    if (!grid) return;
    const list = getExercisesList();
    const filtered = list.filter(ex => {
        const matchMuscle = activeMuscle === 'Semua' || ex.group === activeMuscle;
        const matchEq = activeEquipment === 'Semua Alat' || ex.equipmentCat === activeEquipment;
        return matchMuscle && matchEq;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-12 rounded-2xl bg-white border border-slate-200 text-slate-500 text-sm">
                Belum ada gerakan untuk kombinasi otot <strong class="text-slate-900">${activeMuscle}</strong> dan alat <strong class="text-slate-900">${activeEquipment}</strong>.
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(ex => `
        <button onclick="openExerciseModal(${ex.id})" class="text-left p-5 rounded-2xl bg-white border border-slate-200 hover:border-lime-500 hover:-translate-y-0.5 transition-all group flex flex-col justify-between h-full shadow-sm">
            <div>
                <div class="flex items-center justify-between gap-2 mb-2.5">
                    <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-lime-100 text-lime-800">${ex.group}</span>
                    <span class="text-[11px] text-slate-500 font-medium">${ex.level}</span>
                </div>
                <h3 class="text-base font-bold text-slate-900 group-hover:text-lime-700 transition-colors mb-1.5">${ex.name}</h3>
                <div class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 mb-2">
                    <span>🏋️</span>
                    <span>${ex.equipment}</span>
                </div>
                <p class="text-xs text-slate-500 line-clamp-2">${ex.target}</p>
            </div>
            <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-600 group-hover:text-lime-700">
                <span>Alat, setting & video tutorial</span>
                <svg class="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
            </div>
        </button>
    `).join('');
}

function openExerciseModal(id) {
    const ex = getExercisesList().find(item => item.id === id);
    if (!ex) return;

    document.getElementById('modal-ex-group').textContent = ex.group;
    document.getElementById('modal-ex-level').textContent = ex.level;
    document.getElementById('modal-ex-name').textContent = ex.name;
    document.getElementById('modal-ex-equipment').textContent = ex.equipment;
    document.getElementById('modal-ex-setup').textContent = ex.setup;
    document.getElementById('modal-ex-target').textContent = ex.target;
    document.getElementById('modal-ex-steps').innerHTML = ex.steps.map(s => `<li>${s}</li>`).join('');
    document.getElementById('modal-ex-breathing').textContent = ex.breathing;
    document.getElementById('modal-ex-mistakes').textContent = ex.mistakes;

    const query = encodeURIComponent(`cara ${ex.name} gym yang benar`);
    document.getElementById('modal-ex-video').href = `https://www.youtube.com/results?search_query=${query}`;

    const modal = document.getElementById('exercise-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeExerciseModal() {
    const modal = document.getElementById('exercise-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

// ================= DIET METHODS & QUIZ =================
function renderDietCards() {
    const grid = document.getElementById('diet-cards-grid');
    if (!grid) return;
    if (typeof dietMethods === 'undefined' || !Array.isArray(dietMethods) || dietMethods.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-center py-8 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">File <strong>js/data.js</strong> belum terbaca.</div>`;
        return;
    }
    grid.innerHTML = dietMethods.map(d => `
        <div class="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between space-y-3 shadow-sm">
            <div>
                <span class="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-lime-100 text-lime-800 border border-lime-200 mb-2">${d.tag}</span>
                <h4 class="text-lg font-extrabold text-slate-900 mb-1">${d.name}</h4>
                <p class="text-xs text-slate-600 leading-relaxed mb-3">${d.desc}</p>
                <p class="text-xs text-slate-500"><strong class="text-slate-800">Kelebihan:</strong> ${d.pros}</p>
            </div>
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-700">
                <strong class="text-lime-700 block mb-0.5">Contoh Pola Makan:</strong>
                ${d.schedule}
            </div>
        </div>
    `).join('');
}

function submitDietQuiz(e) {
    e.preventDefault();
    const q1 = document.querySelector('input[name="q1"]:checked').value;
    const q2 = document.querySelector('input[name="q2"]:checked').value;
    const q3 = document.querySelector('input[name="q3"]:checked').value;
    const q4 = document.querySelector('input[name="q4"]:checked').value;
    const allergies = Array.from(document.querySelectorAll('input[name="allergy"]:checked')).map(el => el.value);

    let chosenId = "defisit";
    if (q1 === 'muscle' || q4 === 'experienced') chosenId = "highprotein";
    else if (q2 === 'skip') chosenId = "if";
    else if (q3 === 'low_carb' && q1 === 'fast') chosenId = "lowcarb";

    const list = (typeof dietMethods !== 'undefined' && Array.isArray(dietMethods)) ? dietMethods : [];
    const result = list.find(d => d.id === chosenId) || list[0];
    if (!result) {
        showToast('Pastikan file js/data.js sudah ter-upload!', 'error');
        return;
    }

    document.getElementById('quiz-res-title').textContent = result.name;
    document.getElementById('quiz-res-desc').textContent = `${result.desc} Kelebihannya: ${result.pros}`;
    document.getElementById('quiz-res-schedule').textContent = result.schedule;

    const hasAllergen = (text) => {
        const t = text.toLowerCase();
        if (allergies.includes('seafood') && (t.includes('ikan') || t.includes('udang') || t.includes('seafood'))) return 'seafood';
        if (allergies.includes('egg') && t.includes('telur')) return 'egg';
        if (allergies.includes('dairy') && (t.includes('whey') || t.includes('susu') || t.includes('yogurt'))) return 'dairy';
        if (allergies.includes('soy') && (t.includes('tahu') || t.includes('tempe'))) return 'soy';
        return null;
    };

    const allergyLabels = { seafood: 'Seafood / Ikan', egg: 'Telur', dairy: 'Susu / Whey', soy: 'Kedelai (Tahu/Tempe)' };
    const safeReplacements = {
        seafood: {
            icon: "🍗", name: "Dada Ayam Panggang + Tumis Pokcoy & Wortel (Bebas Seafood)", cal: 310, pro: 38, carb: 10, fat: 8,
            veggieDetail: "1 ikat kecil pokcoy & ½ buah wortel iris",
            cookSteps: "1. Bumbui 130g dada ayam dengan bawang putih bubuk, lada, dan garam, lalu panggang di teflon anti lengket (±4–5 menit tiap sisi).\n2. Tumis 1 siung bawang putih cincang dengan ½ sdt minyak, masukkan wortel iris 2 menit, lalu pokcoy 1–2 menit. Tambahkan sedikit air dan sejumput garam."
        },
        egg: {
            icon: "🍗", name: "Suwir Ayam Rebus + Sayur Bening Bayam & Labu Siam (Bebas Telur)", cal: 220, pro: 28, carb: 8, fat: 5,
            veggieDetail: "1 mangkuk bayam segar & ½ potong labu siam",
            cookSteps: "1. Rebus dada ayam dengan garam & sedikit jahe sampai matang, angkat lalu suwir-suwir.\n2. Rebus air dengan irisan bawang merah & putih, masukkan labu siam 3–4 menit lalu bayam 1–2 menit. Sajikan hangat."
        },
        dairy: {
            icon: "🥣", name: "Oatmeal + Pisang + Ayam Suwir (Bebas Susu/Whey)", cal: 285, pro: 22, carb: 38, fat: 4.5,
            veggieDetail: "Opsional: irisan daun bawang untuk topping ayam",
            cookSteps: "1. Masak 4–5 sdm oatmeal dengan air panas hingga mengental.\n2. Sajikan bersama ½ buah pisang potong atau tambahkan topping dada ayam suwir berbumbu gurih di sampingnya."
        },
        soy: {
            icon: "🥩", name: "Tumis Daging Sapi Tanpa Lemak + Brokoli & Paprika (Bebas Kedelai)", cal: 290, pro: 30, carb: 10, fat: 12,
            veggieDetail: "100g brokoli potong & ½ buah paprika",
            cookSteps: "1. Iris tipis daging sapi tanpa lemak, marinasi dengan lada & bawang putih.\n2. Tumis cepat di teflon dengan ½ sdt minyak, masukkan brokoli & paprika + sedikit air, masak 3–4 menit hingga matang."
        }
    };

    let replacedCount = 0;
    window.currentQuizMeals = (result.meals || []).map(m => {
        const hit = hasAllergen(m.name);
        if (hit) {
            replacedCount++;
            return { ...m, ...safeReplacements[hit], swapped: true };
        }
        return { ...m, swapped: false };
    });

    const allergyNoteEl = document.getElementById('quiz-allergy-note');
    if (allergies.length > 0) {
        const listText = allergies.map(a => allergyLabels[a]).join(', ');
        allergyNoteEl.textContent = replacedCount > 0
            ? `🛡️ Filter Alergi Aktif (${listText}): ${replacedCount} menu otomatis diganti ke alternatif yang aman buat kamu.`
            : `🛡️ Filter Alergi Aktif (${listText}): Semua contoh menu di bawah ini aman buat kamu.`;
        allergyNoteEl.classList.remove('hidden');
    } else {
        allergyNoteEl.classList.add('hidden');
    }

    const mealsEl = document.getElementById('quiz-res-meals');
    mealsEl.innerHTML = window.currentQuizMeals.map((m, idx) => `
        <div class="p-3.5 rounded-xl bg-slate-50 border ${m.swapped ? 'border-sky-300' : 'border-slate-200'} hover:border-lime-400 transition-all flex flex-col justify-between gap-2.5">
            <div>
                <div class="flex items-center justify-between gap-2 mb-1">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-lime-700">${m.icon} ${m.time} ${m.swapped ? '<span class="ml-1 px-1.5 py-0.5 rounded bg-sky-100 text-sky-700">Diganti Aman</span>' : ''}</span>
                    <span class="text-[11px] font-extrabold text-slate-900">${m.cal} kkal</span>
                </div>
                <p class="text-xs font-bold text-slate-900 leading-snug">${m.name}</p>
                ${m.veggieDetail ? `<p class="text-[11px] text-emerald-700 mt-1">🥬 <strong>Sayur:</strong> ${m.veggieDetail}</p>` : ''}
                <div class="flex items-center gap-2.5 mt-1.5 text-[10px] font-semibold">
                    <span class="text-blue-600">P: ${m.pro}g</span>
                    <span class="text-amber-600">K: ${m.carb}g</span>
                    <span class="text-rose-600">L: ${m.fat}g</span>
                </div>
                ${m.cookSteps ? `
                    <div id="cook-steps-${idx}" class="hidden mt-2.5 p-2.5 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-700 leading-relaxed whitespace-pre-line">
                        <span class="font-bold text-amber-700 block mb-1">👨‍🍳 Cara Masak Singkat:</span>${m.cookSteps}
                    </div>
                ` : ''}
            </div>
            <div class="flex gap-2">
                ${m.cookSteps ? `
                    <button type="button" onclick="toggleCookSteps(${idx})" class="px-3 py-1.5 rounded-lg bg-white hover:bg-amber-50 text-amber-700 text-[11px] font-bold transition-all border border-slate-200 shrink-0">
                        🍳 Cara Masak
                    </button>
                ` : ''}
                <button type="button" onclick="addCurrentQuizMealToLog(${idx})" class="flex-1 py-1.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-slate-950 text-[11px] font-bold transition-all">
                    + Catat ke Jurnal
                </button>
            </div>
        </div>
    `).join('');

    const box = document.getElementById('quiz-result-box');
    box.classList.remove('hidden');
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    showToast("Rekomendasi diet, detail sayur & cara masak siap!");
}

function toggleCookSteps(idx) {
    document.getElementById(`cook-steps-${idx}`)?.classList.toggle('hidden');
}

function addCurrentQuizMealToLog(mealIdx) {
    const meal = window.currentQuizMeals?.[mealIdx];
    if (!meal) return;
    appState.foods.unshift({ id: Date.now(), name: meal.name, cal: meal.cal, pro: meal.pro, carb: meal.carb, fat: meal.fat });
    saveState();
    renderFoodLog();
    updateDashboard();
    showToast(`${meal.name} berhasil masuk ke jurnal!`);
}

// ================= AUTH MODAL HELPERS =================
let currentAuthMode = 'login';
window.isUserLoggedIn = false;

function openAuthModal() {
    const modal = document.getElementById('auth-modal');
    document.getElementById('auth-error-msg')?.classList.add('hidden');
    if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
}

function closeAuthModal() {
    if (!window.isUserLoggedIn) return;
    const modal = document.getElementById('auth-modal');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
}

function switchAuthTab(mode) {
    currentAuthMode = mode;
    const loginTab = document.getElementById('auth-tab-login');
    const regTab = document.getElementById('auth-tab-register');
    const submitBtn = document.getElementById('auth-submit-btn');
    document.getElementById('auth-error-msg')?.classList.add('hidden');

    if (mode === 'login') {
        loginTab.className = 'py-2 rounded-lg text-xs font-bold bg-lime-400 text-slate-950 transition-all shadow-sm';
        regTab.className = 'py-2 rounded-lg text-xs font-bold text-slate-500 hover:text-slate-900 transition-all';
        submitBtn.textContent = 'Masuk ke Akun';
    } else {
        regTab.className = 'py-2 rounded-lg text-xs font-bold bg-lime-400 text-slate-950 transition-all shadow-sm';
        loginTab.className = 'py-2 rounded-lg text-xs font-bold text-slate-500 hover:text-slate-900 transition-all';
        submitBtn.textContent = 'Buat Akun Baru';
    }
}

// ================= INIT =================
function initGerakInApp() {
    try { setGreeting(); } catch (e) { console.error(e); }
    try { loadSavedGeminiKey(); } catch (e) { console.error(e); }
    try { renderQuickChecklist(); } catch (e) { console.error(e); }
    try { populateCalcForm(); } catch (e) { console.error(e); }
    try { populateProfileView(); } catch (e) { console.error(e); }
    try { populateQuickFoodSelect(); } catch (e) { console.error(e); }
    try { renderFoodLog(); } catch (e) { console.error(e); }
    try { renderWorkoutLog(); } catch (e) { console.error(e); }
    try { updateDashboard(); } catch (e) { console.error(e); }
    try { renderMuscleFilters(); } catch (e) { console.error(e); }
    try { renderEquipmentFilters(); } catch (e) { console.error(e); }
    try { renderExercises(); } catch (e) { console.error(e); }
    try { renderDietCards(); } catch (e) { console.error(e); }

    document.getElementById('science-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'science-modal') closeScienceModal();
    });
    document.getElementById('exercise-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'exercise-modal') closeExerciseModal();
    });
    document.getElementById('auth-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'auth-modal' && window.isUserLoggedIn) closeAuthModal();
    });

    if (window.isUserLoggedIn && !appState.onboarded) {
        const obModal = document.getElementById('onboarding-modal');
        if (obModal) {
            obModal.classList.remove('hidden');
            obModal.classList.add('flex');
        }
    }
}

document.addEventListener('DOMContentLoaded', initGerakInApp);
window.onload = initGerakInApp;
