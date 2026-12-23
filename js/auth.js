import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
    getAuth,
    signInWithCustomToken,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// ================= UPDATE TAMPILAN STATUS CLOUD =================
const updateCloudUI = (connected, uidText, label, userObj = null) => {
    const dot = document.getElementById('cloud-status-dot');
    const badge = document.getElementById('cloud-status-badge');
    const uidEl = document.getElementById('cloud-user-id');
    const emailEl = document.getElementById('cloud-user-email');
    const btnOpen = document.getElementById('btn-open-auth');
    const btnOut = document.getElementById('btn-logout');

    if (dot) dot.className = `w-2.5 h-2.5 rounded-full ${connected ? 'bg-lime-400' : 'bg-amber-400'}`;
    if (badge) {
        badge.textContent = label;
        badge.className = `text-[10px] font-bold px-2 py-0.5 rounded-full ${
            connected ? 'bg-lime-100 text-lime-800' : 'bg-amber-100 text-amber-800'
        }`;
    }
    if (uidEl) uidEl.textContent = uidText || '-';

    const isSignedInAccount = userObj && !userObj.isAnonymous;
    if (emailEl) emailEl.textContent = isSignedInAccount ? (userObj.email || 'Pengguna Terdaftar') : 'Tamu (Belum Login)';
    if (btnOpen) btnOpen.textContent = isSignedInAccount ? 'Ganti Akun' : 'Masuk / Daftar';
    if (btnOut) btnOut.classList.toggle('hidden', !isSignedInAccount);
};

// ================= AUTENTIKASI EMAIL & GOOGLE =================
let authInstance = null;

window.submitAuthForm = async (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;
    const errEl = document.getElementById('auth-error-msg');
    const btn = document.getElementById('auth-submit-btn');

    if (!authInstance) {
        if (errEl) {
            errEl.textContent = 'Layanan akun belum terhubung.';
            errEl.classList.remove('hidden');
        }
        return;
    }

    errEl?.classList.add('hidden');
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Memproses...';

    try {
        if (currentAuthMode === 'register') {
            await createUserWithEmailAndPassword(authInstance, email, password);
            showToast('Akun berhasil dibuat & tersambung!');
        } else {
            await signInWithEmailAndPassword(authInstance, email, password);
            showToast('Berhasil masuk ke akun!');
        }
        window.isUserLoggedIn = true;
        closeAuthModal();
    } catch (err) {
        if (errEl) {
            errEl.textContent = err.message || 'Gagal autentikasi. Cek email & passwordmu.';
            errEl.classList.remove('hidden');
        }
    } finally {
        btn.disabled = false;
        btn.textContent = originalText;
    }
};

window.handleGoogleLogin = async () => {
    const errEl = document.getElementById('auth-error-msg');
    if (!authInstance) {
        if (errEl) {
            errEl.textContent = 'Layanan akun belum terhubung.';
            errEl.classList.remove('hidden');
        }
        return;
    }

    errEl?.classList.add('hidden');
    try {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        await signInWithPopup(authInstance, provider);
        window.isUserLoggedIn = true;
        closeAuthModal();
        showToast('Berhasil masuk dengan Google!');
    } catch (err) {
        if (errEl) {
            errEl.textContent = err.message || 'Login Google dibatalkan atau gagal.';
            errEl.classList.remove('hidden');
        }
    }
};

window.handleLogout = async () => {
    if (!authInstance) return;
    try {
        await signOut(authInstance);
        window.isUserLoggedIn = false;
        openAuthModal();
        showToast('Berhasil keluar dari akun.');
    } catch (err) {
        showToast('Gagal keluar dari akun.', 'error');
    }
};

// ================= INISIALISASI FIREBASE & SINKRONISASI CLOUD =================
async function initCloudSync() {
    const appId = typeof __app_id !== 'undefined' ? __app_id : 'gerakin-de6b3';

    const defaultFirebaseConfig = {
        apiKey: "AIzaSyA5CHTpzttSCEPvh8huzPuiUILgiEX0oeA",
        authDomain: "gerakin-de6b3.firebaseapp.com",
        projectId: "gerakin-de6b3",
        storageBucket: "gerakin-de6b3.firebasestorage.app",
        messagingSenderId: "418642158367",
        appId: "1:418642158367:web:d218315a5950be49e7062a"
    };

    try {
        const firebaseConfig = typeof __firebase_config !== 'undefined'
            ? JSON.parse(__firebase_config)
            : defaultFirebaseConfig;

        const app = initializeApp(firebaseConfig);
        const auth = getAuth(app);
        authInstance = auth;
        const db = getFirestore(app);

        // Hanya pakai custom token jika tersedia dari environment
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
            await signInWithCustomToken(auth, __initial_auth_token);
        }

        let unsubscribeSnapshot = null;

        onAuthStateChanged(auth, (user) => {
            if (unsubscribeSnapshot) {
                unsubscribeSnapshot();
                unsubscribeSnapshot = null;
            }

            if (!user) {
                window.isUserLoggedIn = false;
                updateCloudUI(false, '-', 'Belum Masuk', null);
                openAuthModal();
                return;
            }

            const userId = user.uid;
            const isSignedInAccount = !user.isAnonymous;
            window.isUserLoggedIn = isSignedInAccount;
            updateCloudUI(true, userId, isSignedInAccount ? 'Tersinkron' : 'Belum Login', user);

            if (!isSignedInAccount) {
                openAuthModal();
                return;
            } else {
                const authModal = document.getElementById('auth-modal');
                if (authModal) {
                    authModal.classList.add('hidden');
                    authModal.classList.remove('flex');
                }
            }

            const stateDocRef = doc(db, 'artifacts', appId, 'users', userId, 'profile', 'main');

            let isRemoteUpdate = false;
            window.syncStateToCloud = async (state) => {
                if (!user || isRemoteUpdate) return;
                try {
                    await setDoc(stateDocRef, { ...state, updatedAt: Date.now() }, { merge: true });
                } catch (err) {
                    console.error("Gagal sinkronisasi ke cloud:", err);
                }
            };

            unsubscribeSnapshot = onSnapshot(stateDocRef, (snap) => {
                if (!snap.exists()) {
                    window.syncStateToCloud(appState);
                    return;
                }

                const remoteData = snap.data();
                if (!remoteData) return;

                isRemoteUpdate = true;
                appState = {
                    ...appState,
                    ...remoteData,
                    profile: { ...appState.profile, ...(remoteData.profile || {}) },
                    foods: Array.isArray(remoteData.foods) ? remoteData.foods : appState.foods
                };

                try {
                    localStorage.setItem('gerakin_state_v1', JSON.stringify(appState));
                } catch (e) {}

                // Sinkronisasi API Key Gemini & tampilan setelah data cloud masuk
                if (typeof setGreeting === 'function') setGreeting();
                if (typeof loadSavedGeminiKey === 'function') loadSavedGeminiKey();
                if (typeof populateCalcForm === 'function') populateCalcForm();
                if (typeof populateProfileView === 'function') populateProfileView();
                if (typeof renderFoodLog === 'function') renderFoodLog();
                if (typeof updateDashboard === 'function') updateDashboard();

                if (appState.onboarded) {
                    const obModal = document.getElementById('onboarding-modal');
                    if (obModal) {
                        obModal.classList.add('hidden');
                        obModal.classList.remove('flex');
                    }
                }
                isRemoteUpdate = false;
            }, (error) => {
                console.error("Error listener cloud:", error);
                updateCloudUI(false, userId, 'Sinkronisasi Terkendala', user);
            });
        });
    } catch (err) {
        console.error("Gagal inisialisasi cloud:", err);
        updateCloudUI(false, '-', 'Offline / Error', null);
    }
}

initCloudSync();
