// Firebase Configuration
// Firebase Realtime Database 및 Authentication 설정
// Firebase Console에서 가져온 실제 설정 값

const firebaseConfig = {
    apiKey: "AIzaSyCBz47g_5ye0SnZHOyAb3q2pKbdl7utbOM",
    authDomain: "dongwoo-411d4.firebaseapp.com",
    databaseURL: "https://dongwoo-411d4-default-rtdb.firebaseio.com",
    projectId: "dongwoo-411d4",
    storageBucket: "dongwoo-411d4.firebasestorage.app",
    messagingSenderId: "124714434576",
    appId: "1:124714434576:web:fe54d79578c2d442c98a95",
    measurementId: "G-PT0TM4KVW7"
};

// Firebase 초기화 - 전역 변수로 선언
var database;
var auth;

// Firebase 초기화 함수
function initializeFirebase() {
    try {
        // Firebase SDK가 로드될 때까지 대기
        if (typeof firebase === 'undefined') {
            console.warn('Firebase SDK가 아직 로드되지 않았습니다. 재시도 중...');
            setTimeout(initializeFirebase, 200);
            return false;
        }
        
        // Firebase가 이미 초기화되어 있지 않은 경우에만 초기화
        if (!firebase.apps || firebase.apps.length === 0) {
            const app = firebase.initializeApp(firebaseConfig);
            console.log('Firebase 앱 초기화 완료:', app.name);
        } else {
            console.log('Firebase 앱이 이미 초기화되어 있습니다.');
        }
        
        // Database와 Auth 인스턴스 가져오기
        database = firebase.database();
        auth = firebase.auth();
        
        // 초기화 확인
        if (!database || !auth) {
            throw new Error('Database 또는 Auth 인스턴스를 가져올 수 없습니다.');
        }
        
        console.log('Firebase 초기화 완료 (Database & Authentication)');
        console.log('Database URL:', firebaseConfig.databaseURL);
        console.log('Database 인스턴스:', database);
        console.log('Auth 인스턴스:', auth);
        
        // 전역 window 객체에도 할당 (확실성을 위해)
        if (typeof window !== 'undefined') {
            window.firebaseDatabase = database;
            window.firebaseAuth = auth;
            window.firebaseApp = firebase.app();
        }
        
        return true;
    } catch (error) {
        console.error('Firebase 초기화 오류:', error);
        console.error('오류 상세:', error.message);
        console.error('오류 스택:', error.stack);
        return false;
    }
}

// 즉시 초기화 시도 (스크립트가 로드되자마자)
(function() {
    // Firebase SDK가 로드될 때까지 대기하는 함수
    function waitForFirebaseSDK(attempts = 0) {
        if (typeof firebase !== 'undefined') {
            // Firebase SDK가 로드되었으면 초기화
            console.log('Firebase SDK 감지됨, 초기화 시작...');
            initializeFirebase();
        } else if (attempts < 50) {
            // 아직 로드되지 않았으면 100ms 후 다시 시도 (최대 5초)
            setTimeout(() => waitForFirebaseSDK(attempts + 1), 100);
        } else {
            console.error('Firebase SDK를 로드할 수 없습니다. 스크립트 태그를 확인하세요.');
        }
    }
    
    // 즉시 시도
    waitForFirebaseSDK();
    
    // DOM 로드 후에도 한 번 더 시도 (안전장치)
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => {
                if (typeof database === 'undefined' || typeof auth === 'undefined') {
                    console.log('DOM 로드 후 Firebase 재초기화 시도...');
                    initializeFirebase();
                }
            }, 300);
        });
    } else {
        setTimeout(() => {
            if (typeof database === 'undefined' || typeof auth === 'undefined') {
                console.log('즉시 Firebase 초기화 시도...');
                initializeFirebase();
            }
        }, 300);
    }
})();
