// Mobile Menu Toggle
const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
const nav = document.querySelector('.nav');

if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => {
        nav.classList.toggle('active');
    });
}

// Smooth Scroll for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const headerOffset = 80;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });

            // Close mobile menu if open
            if (nav.classList.contains('active')) {
                nav.classList.remove('active');
            }
        }
    });
});

// Active Navigation Link on Scroll
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

function updateActiveNav() {
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

window.addEventListener('scroll', updateActiveNav);

// Portfolio Filter
const filterButtons = document.querySelectorAll('.filter-btn');
const portfolioItems = document.querySelectorAll('.portfolio-item');

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Remove active class from all buttons
        filterButtons.forEach(btn => btn.classList.remove('active'));
        // Add active class to clicked button
        button.classList.add('active');

        const filterValue = button.getAttribute('data-filter');

        portfolioItems.forEach(item => {
            if (filterValue === 'all') {
                item.classList.remove('hide');
                item.style.animation = 'fadeIn 0.5s';
            } else {
                const itemCategory = item.getAttribute('data-category');
                if (itemCategory === filterValue) {
                    item.classList.remove('hide');
                    item.style.animation = 'fadeIn 0.5s';
                } else {
                    item.classList.add('hide');
                }
            }
        });
    });
});

// Add fadeIn animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: scale(0.9);
        }
        to {
            opacity: 1;
            transform: scale(1);
        }
    }
`;
document.head.appendChild(style);

// Header Scroll Effect
const header = document.querySelector('.header');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 100) {
        header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
    } else {
        header.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
    }

    lastScroll = currentScroll;
});

// Intersection Observer for Fade-in Animations with Stagger Effect
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0) scale(1)';
                entry.target.classList.add('animate-in');
            }, index * 100); // Stagger animation
        }
    });
}, observerOptions);

// Observe service cards with stagger
document.querySelectorAll('.service-card').forEach((item, index) => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(30px) scale(0.95)';
    item.style.transition = 'opacity 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275), transform 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    observer.observe(item);
});

// Observe portfolio items with stagger
document.querySelectorAll('.portfolio-item').forEach((item, index) => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(30px) scale(0.95)';
    item.style.transition = 'opacity 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275), transform 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    observer.observe(item);
});

// Observe contact items with stagger
document.querySelectorAll('.contact-item').forEach((item, index) => {
    item.style.opacity = '0';
    item.style.transform = 'translateX(-30px)';
    item.style.transition = 'opacity 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275), transform 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    observer.observe(item);
});

// Observe info cards with stagger
document.querySelectorAll('.info-card').forEach((item, index) => {
    item.style.opacity = '0';
    item.style.transform = 'translateX(-20px)';
    item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(item);
});

// Observe about section elements
const aboutObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateX(0)';
        }
    });
}, { threshold: 0.2 });

// Observe about image and text
const aboutImage = document.querySelector('.about-image');
const aboutInfo = document.querySelector('.about-info');

if (aboutImage) {
    aboutImage.style.opacity = '0';
    aboutImage.style.transform = 'translateX(-50px)';
    aboutImage.style.transition = 'opacity 1s ease, transform 1s ease';
    aboutObserver.observe(aboutImage);
}

if (aboutInfo) {
    aboutInfo.style.opacity = '0';
    aboutInfo.style.transform = 'translateX(50px)';
    aboutInfo.style.transition = 'opacity 1s ease, transform 1s ease';
    aboutObserver.observe(aboutInfo);
}

// Form Validation (if contact form is added later)
function validatePhone(phone) {
    const phoneRegex = /^010-\d{4}-\d{4}$/;
    return phoneRegex.test(phone);
}

// User Authentication System with Firebase
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// Initialize admin account in Firebase if not exists
function initializeAdminAccount() {
    if (typeof auth === 'undefined' || typeof database === 'undefined') {
        console.error('Firebase가 초기화되지 않았습니다.');
        // Firebase가 로드될 때까지 대기
        setTimeout(initializeAdminAccount, 1000);
        return;
    }
    
    // Firebase Database에서 관리자 계정 확인 (이메일이 'admin@dongwoo.com'인 사용자 찾기)
    database.ref('users').orderByChild('email').equalTo('admin@dongwoo.com').once('value', (snapshot) => {
        if (!snapshot.exists()) {
            // 관리자 계정이 없으면 생성
            console.log('관리자 계정 생성 시도...');
            auth.createUserWithEmailAndPassword('admin@dongwoo.com', 'admin123')
                .then((userCredential) => {
                    const user = userCredential.user;
                    // Realtime Database에 사용자 정보 저장
                    database.ref('users/' + user.uid).set({
                        email: 'admin@dongwoo.com',
                        name: '관리자',
                        isAdmin: true,
                        createdAt: firebase.database.ServerValue.TIMESTAMP
                    }).then(() => {
                        console.log('관리자 계정 생성 완료 (UID: ' + user.uid + ')');
                    }).catch((error) => {
                        console.error('관리자 정보 저장 오류:', error);
                    });
                })
                .catch((error) => {
                    // 이미 존재하는 경우 - 이메일로 로그인해서 UID 찾기
                    if (error.code === 'auth/email-already-in-use') {
                        console.log('관리자 계정이 이미 존재합니다. 정보 확인 중...');
                        auth.signInWithEmailAndPassword('admin@dongwoo.com', 'admin123')
                            .then((userCredential) => {
                                const user = userCredential.user;
                                // Realtime Database에 관리자 정보 확인 및 저장
                                database.ref('users/' + user.uid).once('value', (snapshot) => {
                                    if (!snapshot.exists()) {
                                        // 정보가 없으면 저장
                                        database.ref('users/' + user.uid).set({
                                            email: 'admin@dongwoo.com',
                                            name: '관리자',
                                            isAdmin: true,
                                            createdAt: firebase.database.ServerValue.TIMESTAMP
                                        }).then(() => {
                                            console.log('관리자 정보 저장 완료');
                                        });
                                    } else {
                                        // 정보가 있으면 isAdmin 확인 및 업데이트
                                        const userData = snapshot.val();
                                        if (!userData.isAdmin) {
                                            database.ref('users/' + user.uid).update({
                                                isAdmin: true
                                            }).then(() => {
                                                console.log('관리자 권한 업데이트 완료');
                                            });
                                        }
                                    }
                                });
                                // 로그아웃 (자동 로그인 방지)
                                auth.signOut();
                            })
                            .catch((loginError) => {
                                console.error('관리자 계정 확인 오류:', loginError);
                            });
                    } else {
                        console.error('관리자 계정 생성 오류:', error);
                    }
                });
        } else {
            console.log('관리자 계정이 이미 존재합니다.');
        }
    }).catch((error) => {
        console.error('관리자 계정 확인 오류:', error);
    });
}

// Modal Elements
const loginModal = document.getElementById('loginModal');
const signupModal = document.getElementById('signupModal');
const loginBtn = document.getElementById('loginBtn');
const signupBtn = document.getElementById('signupBtn');
const closeLoginModal = document.getElementById('closeLoginModal');
const closeSignupModal = document.getElementById('closeSignupModal');
const switchToSignup = document.getElementById('switchToSignup');
const switchToLogin = document.getElementById('switchToLogin');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const userMenu = document.getElementById('userMenu');
const userName = document.getElementById('userName');
const logoutBtn = document.getElementById('logoutBtn');

// Open Login Modal
if (loginBtn) {
    loginBtn.addEventListener('click', () => {
        loginModal.classList.add('active');
    });
}

// Open Signup Modal
if (signupBtn) {
    signupBtn.addEventListener('click', () => {
        signupModal.classList.add('active');
    });
}

// Close Modals
if (closeLoginModal) {
    closeLoginModal.addEventListener('click', () => {
        loginModal.classList.remove('active');
    });
}

if (closeSignupModal) {
    closeSignupModal.addEventListener('click', () => {
        signupModal.classList.remove('active');
    });
}

// Switch between modals
if (switchToSignup) {
    switchToSignup.addEventListener('click', (e) => {
        e.preventDefault();
        loginModal.classList.remove('active');
        signupModal.classList.add('active');
    });
}

if (switchToLogin) {
    switchToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        signupModal.classList.remove('active');
        loginModal.classList.add('active');
    });
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === loginModal) {
        loginModal.classList.remove('active');
    }
    if (e.target === signupModal) {
        signupModal.classList.remove('active');
    }
});

// 이메일 자동 완성 함수 (@dongwoo.com 추가)
function formatEmail(input) {
    let value = input.value.trim();
    if (!value) return value;
    
    // @dongwoo.com이 이미 포함되어 있으면 제거하고 아이디만 추출
    if (value.includes('@dongwoo.com')) {
        value = value.replace('@dongwoo.com', '');
    }
    
    // 다른 도메인이 포함되어 있으면 아이디만 추출
    if (value.includes('@')) {
        const atIndex = value.indexOf('@');
        value = value.substring(0, atIndex);
    }
    
    // @dongwoo.com 추가
    return value + '@dongwoo.com';
}

// 입력 필드에서 이메일 값 가져오기 (아이디만 입력된 경우 @dongwoo.com 추가)
function getEmailValue(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return '';
    
    let value = input.value.trim();
    if (!value) return '';
    
    // @dongwoo.com이 이미 포함되어 있으면 제거하고 아이디만 추출
    if (value.includes('@dongwoo.com')) {
        value = value.replace('@dongwoo.com', '');
    }
    
    // 다른 도메인이 포함되어 있으면 아이디만 추출
    if (value.includes('@')) {
        const atIndex = value.indexOf('@');
        value = value.substring(0, atIndex);
    }
    
    // @dongwoo.com 추가
    return value + '@dongwoo.com';
}

// 이메일 입력 필드에 자동 완성 기능 추가
function setupEmailAutoComplete() {
    // 모든 페이지에서 작동하도록 함수를 재사용 가능하게 작성
    function attachEmailAutoComplete(inputId) {
        const emailInput = document.getElementById(inputId);
        if (!emailInput) return;
        
        // 입력 시 @dongwoo.com이 포함되어 있으면 제거 (아이디만 입력하도록)
        emailInput.addEventListener('input', (e) => {
            let value = e.target.value;
            if (value.includes('@dongwoo.com')) {
                value = value.replace('@dongwoo.com', '');
                e.target.value = value;
            }
            // 다른 도메인이 포함되어 있으면 아이디만 추출
            if (value.includes('@') && !value.includes('@dongwoo.com')) {
                const atIndex = value.indexOf('@');
                value = value.substring(0, atIndex);
                e.target.value = value;
            }
        });
    }
    
    // 로그인 및 회원가입 이메일 필드에 자동 완성 기능 추가
    attachEmailAutoComplete('loginEmail');
    attachEmailAutoComplete('signupEmail');
}

// Login Form Submit
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const loginEmailInput = document.getElementById('loginEmail');
        
        // 아이디만 입력된 경우 @dongwoo.com 추가
        const email = getEmailValue('loginEmail');
        
        const password = document.getElementById('loginPassword').value;

        if (typeof auth === 'undefined' || typeof database === 'undefined') {
            alert('Firebase가 초기화되지 않았습니다. 페이지를 새로고침해주세요.');
            return;
        }

        // Firebase Authentication으로 직접 로그인
        auth.signInWithEmailAndPassword(email, password)
            .then((userCredential) => {
                const user = userCredential.user;
                // Firebase Database에서 사용자 정보 가져오기
                database.ref('users/' + user.uid).once('value', (snapshot) => {
                    const userData = snapshot.val();
                    if (userData) {
                        currentUser = {
                            email: userData.email || email,
                            name: userData.name || '사용자',
                            uid: user.uid,
                            isAdmin: userData.isAdmin === true || userData.isAdmin === 'true'
                        };
                    } else {
                        // 정보가 없으면 기본값으로 설정하고 저장
                        currentUser = {
                            email: email,
                            name: email.split('@')[0], // 이메일 앞부분을 이름으로 사용
                            uid: user.uid,
                            isAdmin: false
                        };
                        database.ref('users/' + user.uid).set({
                            email: email,
                            name: currentUser.name,
                            isAdmin: false,
                            createdAt: firebase.database.ServerValue.TIMESTAMP
                        });
                    }
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                    console.log('로그인 성공 - currentUser 저장:', currentUser);
                    console.log('isAdmin 값:', currentUser.isAdmin);
                    updateUI();
                    loginModal.classList.remove('active');
                    loginForm.reset();
                    alert(`환영합니다, ${currentUser.name}님!`);
                    
                    // userLogin 이벤트를 여러 번 전송하여 확실하게 전달
                    window.dispatchEvent(new CustomEvent('userLogin', { detail: currentUser }));
                    setTimeout(() => {
                        window.dispatchEvent(new CustomEvent('userLogin', { detail: currentUser }));
                    }, 100);
                    setTimeout(() => {
                        window.dispatchEvent(new CustomEvent('userLogin', { detail: currentUser }));
                    }, 300);
                });
            })
            .catch((error) => {
                console.error('로그인 오류:', error);
                if (error.code === 'auth/user-not-found') {
                    alert('등록되지 않은 이메일입니다.');
                } else if (error.code === 'auth/wrong-password') {
                    alert('비밀번호가 올바르지 않습니다.');
                } else if (error.code === 'auth/invalid-email') {
                    alert('올바른 이메일 형식이 아닙니다.');
                } else {
                    alert('로그인 중 오류가 발생했습니다: ' + error.message);
                }
            });
    });
}

// Signup Form Submit
if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // 아이디만 입력된 경우 @dongwoo.com 추가
        const email = getEmailValue('signupEmail');
        
        const password = document.getElementById('signupPassword').value;
        const passwordConfirm = document.getElementById('signupPasswordConfirm').value;
        const name = document.getElementById('signupName').value.trim();
        const isAdminCheckbox = document.getElementById('isAdmin');
        
        // 관리자 계정 생성 불가능 (체크박스 숨기기 및 항상 false)
        const isAdmin = false;
        if (isAdminCheckbox) {
            isAdminCheckbox.checked = false;
            isAdminCheckbox.disabled = true;
            isAdminCheckbox.style.display = 'none';
            const label = isAdminCheckbox.closest('label');
            if (label) label.style.display = 'none';
        }

        if (typeof auth === 'undefined' || typeof database === 'undefined') {
            alert('Firebase가 초기화되지 않았습니다. 페이지를 새로고침해주세요.');
            return;
        }

        // 이메일 유효성 검사
        if (!email || !email.includes('@')) {
            alert('올바른 이메일 형식을 입력해주세요.');
            return;
        }

        // 비밀번호 길이 확인
        if (password.length < 6) {
            alert('비밀번호는 6자 이상이어야 합니다.');
            return;
        }

        // 비밀번호 확인 일치 검사
        if (password !== passwordConfirm) {
            alert('비밀번호가 일치하지 않습니다. 다시 확인해주세요.');
            const passwordConfirmInput = document.getElementById('signupPasswordConfirm');
            if (passwordConfirmInput) {
                passwordConfirmInput.focus();
                passwordConfirmInput.value = '';
            }
            return;
        }

        // 비밀번호 확인 일치 검사
        if (password !== passwordConfirm) {
            alert('비밀번호가 일치하지 않습니다. 다시 확인해주세요.');
            document.getElementById('signupPasswordConfirm').focus();
            return;
        }

        // Firebase Authentication에 사용자 생성
        auth.createUserWithEmailAndPassword(email, password)
            .then((userCredential) => {
                const user = userCredential.user;
                
                // Realtime Database에 사용자 정보 저장
                const newUser = {
                    email: email,
                    name: name,
                    isAdmin: isAdmin,
                    createdAt: firebase.database.ServerValue.TIMESTAMP
                };
                
                database.ref('users/' + user.uid).set(newUser)
                    .then(() => {
                        signupModal.classList.remove('active');
                        signupForm.reset();
                        // 비밀번호 확인 필드도 초기화
                        const passwordConfirmInput = document.getElementById('signupPasswordConfirm');
                        if (passwordConfirmInput) passwordConfirmInput.value = '';
                        alert('회원가입이 완료되었습니다! 로그인해주세요.');
                        loginModal.classList.add('active');
                    })
                    .catch((error) => {
                        console.error('사용자 정보 저장 오류:', error);
                        alert('회원가입 중 오류가 발생했습니다. 다시 시도해주세요.');
                        // 생성된 사용자 삭제
                        user.delete();
                    });
            })
            .catch((error) => {
                console.error('회원가입 오류:', error);
                if (error.code === 'auth/email-already-in-use') {
                    alert('이미 사용 중인 이메일입니다.');
                } else if (error.code === 'auth/weak-password') {
                    alert('비밀번호가 너무 약합니다. 6자 이상 입력해주세요.');
                } else if (error.code === 'auth/invalid-email') {
                    alert('올바른 이메일 형식이 아닙니다.');
                } else {
                    alert('회원가입 중 오류가 발생했습니다: ' + error.message);
                }
            });
    });
}

// Logout
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        if (typeof auth !== 'undefined') {
            auth.signOut().then(() => {
                currentUser = null;
                localStorage.removeItem('currentUser');
                updateUI();
                alert('로그아웃되었습니다.');
                // Dispatch custom event for all pages
                window.dispatchEvent(new CustomEvent('userLogout'));
                // 커뮤니티 페이지 이름 필드 업데이트를 위한 추가 이벤트
                setTimeout(() => {
                    window.dispatchEvent(new CustomEvent('userLogout'));
                }, 100);
            }).catch((error) => {
                console.error('로그아웃 오류:', error);
                // 오류가 있어도 로컬에서 로그아웃 처리
                currentUser = null;
                localStorage.removeItem('currentUser');
                updateUI();
                alert('로그아웃되었습니다.');
                window.dispatchEvent(new CustomEvent('userLogout'));
            });
        } else {
            currentUser = null;
            localStorage.removeItem('currentUser');
            updateUI();
            alert('로그아웃되었습니다.');
            window.dispatchEvent(new CustomEvent('userLogout'));
        }
    });
}

// Update UI based on login status
function updateUI() {
    if (currentUser) {
        loginBtn.style.display = 'none';
        signupBtn.style.display = 'none';
        userMenu.style.display = 'flex';
        const adminText = currentUser.isAdmin ? ' (관리자)' : '';
        userName.textContent = `${currentUser.name}님 환영합니다${adminText}`;
        
        // 관리자 페이지 버튼 추가/제거
        let adminBtn = document.getElementById('adminPageBtn');
        if (currentUser.isAdmin) {
            if (!adminBtn) {
                adminBtn = document.createElement('button');
                adminBtn.id = 'adminPageBtn';
                adminBtn.className = 'btn-admin-page';
                adminBtn.innerHTML = '<i class="fas fa-user-shield"></i> 관리자 페이지';
                adminBtn.onclick = () => {
                    window.location.href = 'admin.html';
                };
                userMenu.appendChild(adminBtn);
            }
            adminBtn.style.display = 'inline-block';
        } else {
            if (adminBtn) {
                adminBtn.style.display = 'none';
            }
        }
    } else {
        loginBtn.style.display = 'block';
        signupBtn.style.display = 'block';
        userMenu.style.display = 'none';
        
        // 관리자 버튼 제거
        const adminBtn = document.getElementById('adminPageBtn');
        if (adminBtn) {
            adminBtn.style.display = 'none';
        }
    }
}

// Firebase 초기화 확인 및 대기 함수
function waitForFirebase(callback, maxAttempts = 20, attempt = 0) {
    // 전역 변수 또는 window 객체에서 확인
    const db = typeof database !== 'undefined' ? database : (typeof window !== 'undefined' && window.firebaseDatabase);
    const authInstance = typeof auth !== 'undefined' ? auth : (typeof window !== 'undefined' && window.firebaseAuth);
    
    if (db && authInstance) {
        // 전역 변수에 할당 (확실성을 위해)
        if (typeof database === 'undefined') database = db;
        if (typeof auth === 'undefined') auth = authInstance;
        callback();
    } else if (attempt < maxAttempts) {
        setTimeout(() => {
            waitForFirebase(callback, maxAttempts, attempt + 1);
        }, 300);
    } else {
        console.error('Firebase 초기화를 기다리는 중 시간 초과. firebase-config.js가 올바르게 로드되었는지 확인하세요.');
        console.error('현재 상태 - database:', typeof database, 'auth:', typeof auth);
        console.error('window 상태 - firebaseDatabase:', typeof window !== 'undefined' ? typeof window.firebaseDatabase : 'N/A', 'firebaseAuth:', typeof window !== 'undefined' ? typeof window.firebaseAuth : 'N/A');
    }
}

// Initialize UI on page load
document.addEventListener('DOMContentLoaded', () => {
    updateActiveNav();
    updateUI();
    
    // 이메일 자동 완성 기능 설정
    setupEmailAutoComplete();
    
    // 회원가입 폼에서 관리자 체크박스 숨기기
    const isAdminCheckbox = document.getElementById('isAdmin');
    if (isAdminCheckbox) {
        isAdminCheckbox.checked = false;
        isAdminCheckbox.disabled = true;
        isAdminCheckbox.style.display = 'none';
        const label = isAdminCheckbox.closest('label');
        if (label) label.style.display = 'none';
    }
    
    // Firebase 초기화 대기 후 관리자 계정 확인
    waitForFirebase(() => {
        // Firebase Auth 상태 확인
        auth.onAuthStateChanged((user) => {
            if (user) {
                // 로그인된 사용자 정보 가져오기
                database.ref('users/' + user.uid).once('value', (snapshot) => {
                    const userData = snapshot.val();
                    if (userData) {
                        currentUser = {
                            email: userData.email || user.email,
                            name: userData.name || '사용자',
                            uid: user.uid,
                            isAdmin: userData.isAdmin === true || userData.isAdmin === 'true'
                        };
                        localStorage.setItem('currentUser', JSON.stringify(currentUser));
                        console.log('Auth 상태 변경 감지 - currentUser:', currentUser);
                        updateUI();
                        // 다른 페이지에 알림
                        window.dispatchEvent(new CustomEvent('userLogin', { detail: currentUser }));
                    } else {
                        // 정보가 없으면 기본값으로 설정
                        currentUser = {
                            email: user.email,
                            name: user.email.split('@')[0],
                            uid: user.uid,
                            isAdmin: false
                        };
                        localStorage.setItem('currentUser', JSON.stringify(currentUser));
                        updateUI();
                    }
                });
            } else {
                // 로그아웃 상태
                currentUser = null;
                localStorage.removeItem('currentUser');
                updateUI();
            }
        });
        
        // 관리자 계정 초기화
        initializeAdminAccount();
    });
    
    // Add loading animation
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s';
        document.body.style.opacity = '1';
    }, 100);
});

