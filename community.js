// Community Guestbook Management System with Firebase
let guestbooks = [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let editingGuestbookId = null;

// Firebase Database Reference
let guestbooksRef;
if (typeof database !== 'undefined') {
    guestbooksRef = database.ref('guestbooks');
} else {
    console.error('Firebase database가 초기화되지 않았습니다.');
}

// DOM Elements (초기화 시점에 가져오기)
let guestbookForm;
let authorNameInput;
let messageInput;
let guestbookList;
let emptyState;
let loginRequiredMessage;
let loginFromFormBtn;

// DOM 요소 가져오기 함수
function getDOMElements() {
    guestbookForm = document.getElementById('guestbookForm');
    authorNameInput = document.getElementById('authorName');
    messageInput = document.getElementById('message');
    guestbookList = document.getElementById('guestbookList');
    emptyState = document.getElementById('emptyState');
    loginRequiredMessage = document.getElementById('loginRequiredMessage');
    loginFromFormBtn = document.getElementById('loginFromFormBtn');
}

// Format date
function formatDate(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
}

// Get time ago
function getTimeAgo(date) {
    const now = new Date();
    const past = new Date(date);
    const diff = now - past;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}일 전`;
    if (hours > 0) return `${hours}시간 전`;
    if (minutes > 0) return `${minutes}분 전`;
    return '방금 전';
}

// Get avatar initial
function getAvatarInitial(name) {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
}

// Update author name field based on login status
function updateAuthorNameField() {
    // DOM 요소 다시 가져오기 (매번 새로 가져오기)
    authorNameInput = document.getElementById('authorName');
    guestbookForm = document.getElementById('guestbookForm');
    loginRequiredMessage = document.getElementById('loginRequiredMessage');
    
    console.log('=== updateAuthorNameField 호출 ===');
    console.log('authorNameInput 요소:', authorNameInput);
    console.log('guestbookForm 요소:', guestbookForm);
    
    // localStorage에서 사용자 정보 확인
    const savedUserStr = localStorage.getItem('currentUser');
    const savedUser = savedUserStr ? JSON.parse(savedUserStr) : null;
    console.log('localStorage에서 사용자 정보:', savedUser);
    
    // Firebase Auth에서 현재 사용자 확인
    const authInstance = typeof auth !== 'undefined' ? auth : (typeof window !== 'undefined' && window.firebaseAuth);
    const db = typeof database !== 'undefined' ? database : (typeof window !== 'undefined' && window.firebaseDatabase);
    
    console.log('Firebase 인스턴스:', {
        auth: !!authInstance,
        authCurrentUser: authInstance ? !!authInstance.currentUser : false,
        database: !!db
    });
    
    // 사용자 정보 결정 (우선순위: Firebase Auth > localStorage)
    let userToUse = null;
    
    if (authInstance && authInstance.currentUser && db) {
        // Firebase Auth에서 사용자 확인됨 - Firebase Database에서 정보 가져오기
        console.log('Firebase Auth에서 사용자 확인:', authInstance.currentUser.uid);
        
        db.ref('users/' + authInstance.currentUser.uid).once('value', (snapshot) => {
            const userData = snapshot.val();
            console.log('Firebase Database 사용자 데이터:', userData);
            
            if (userData && userData.name) {
                currentUser = {
                    email: userData.email || authInstance.currentUser.email,
                    name: userData.name,
                    uid: authInstance.currentUser.uid,
                    isAdmin: userData.isAdmin === true || userData.isAdmin === 'true' || userData.isAdmin === 1
                };
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                userToUse = currentUser;
            } else {
                // Firebase에 데이터가 없으면 이메일에서 이름 추출
                const emailName = authInstance.currentUser.email.split('@')[0];
                currentUser = {
                    email: authInstance.currentUser.email,
                    name: emailName,
                    uid: authInstance.currentUser.uid,
                    isAdmin: false
                };
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                userToUse = currentUser;
            }
            
            // 이름 필드 업데이트
            setAuthorNameField(userToUse);
        }).catch((error) => {
            console.error('Firebase Database 읽기 오류:', error);
            // 오류 시 localStorage 사용
            if (savedUser && savedUser.name) {
                setAuthorNameField(savedUser);
            }
        });
    } else if (savedUser && savedUser.name) {
        // localStorage에 사용자 정보가 있으면 사용
        currentUser = savedUser;
        userToUse = savedUser;
        setAuthorNameField(userToUse);
    } else {
        // 로그인하지 않은 경우
        setAuthorNameField(null);
    }
}

// 이름 필드 설정 함수 (분리)
function setAuthorNameField(user) {
    // DOM 요소 다시 가져오기 (여러 번 시도)
    let nameInput = document.getElementById('authorName');
    let form = document.getElementById('guestbookForm');
    let loginMsg = document.getElementById('loginRequiredMessage');
    
    // 요소를 찾지 못하면 다시 시도
    if (!nameInput) {
        console.warn('authorNameInput을 찾지 못함, 재시도...');
        setTimeout(() => {
            nameInput = document.getElementById('authorName');
            if (nameInput && user && user.name) {
                nameInput.value = user.name;
                console.log('✅ 재시도 후 이름 필드에 값 입력:', user.name);
            }
        }, 100);
    }
    
    console.log('setAuthorNameField 호출, user:', user);
    console.log('authorNameInput 요소:', nameInput);
    console.log('현재 이름 필드 값:', nameInput ? nameInput.value : '요소 없음');
    
    if (user && user.name) {
        // 로그인한 경우
        if (nameInput) {
            nameInput.value = user.name;
            nameInput.placeholder = '';
            console.log('✅✅✅ 이름 필드에 값 입력 성공:', user.name);
            console.log('입력 후 이름 필드 값 확인:', nameInput.value);
            
            // 강제로 다시 설정 (혹시 모를 경우를 대비)
            setTimeout(() => {
                const checkInput = document.getElementById('authorName');
                if (checkInput && checkInput.value !== user.name) {
                    checkInput.value = user.name;
                    console.log('강제로 이름 필드 재설정:', user.name);
                }
            }, 50);
        } else {
            console.error('❌ authorNameInput 요소를 찾을 수 없습니다!');
            console.error('페이지에 #authorName 요소가 있는지 확인하세요.');
        }
        
        // 로그인 안내 메시지 숨기기
        if (loginMsg) {
            loginMsg.style.display = 'none';
        }
        
        // form 활성화
        if (form) {
            const formRow = form.querySelector('.form-row');
            if (formRow) {
                formRow.style.display = 'flex';
                const inputs = formRow.querySelectorAll('input, textarea, button');
                inputs.forEach(input => {
                    input.disabled = false;
                    input.style.pointerEvents = 'auto';
                    input.style.opacity = '1';
                });
            }
        }
    } else {
        // 로그인하지 않은 경우
        if (nameInput) {
            nameInput.value = '';
            nameInput.placeholder = '';
        }
        
        if (loginMsg) {
            loginMsg.style.display = 'block';
        }
        
        if (form) {
            const formRow = form.querySelector('.form-row');
            if (formRow) {
                formRow.style.display = 'flex';
                const inputs = formRow.querySelectorAll('input, textarea, button');
                inputs.forEach(input => {
                    input.disabled = true;
                    input.style.pointerEvents = 'none';
                    input.style.opacity = '0.5';
                });
            }
        }
    }
}

// Load guestbooks from Firebase
function loadGuestbooks() {
    if (!guestbooksRef) {
        console.error('Firebase guestbooksRef가 초기화되지 않았습니다.');
        return;
    }
    
    guestbooksRef.on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            // Firebase에서 가져온 데이터를 배열로 변환
            guestbooks = Object.keys(data).map(key => ({
                id: key,
                ...data[key]
            }));
        } else {
            guestbooks = [];
        }
        renderGuestbooks();
    }, (error) => {
        console.error('방명록 로드 오류:', error);
        alert('방명록을 불러오는 중 오류가 발생했습니다.');
    });
}

// Render guestbook list
function renderGuestbooks() {
    console.log('renderGuestbooks 호출됨, 방명록 개수:', guestbooks.length);
    
    if (!guestbookList) {
        console.error('guestbookList 요소를 찾을 수 없습니다');
        return;
    }
    
    if (guestbooks.length === 0) {
        guestbookList.innerHTML = '';
        if (emptyState) emptyState.style.display = 'block';
        console.log('방명록이 없어서 empty state 표시');
        return;
    }

    if (emptyState) emptyState.style.display = 'none';
    
    // Sort by date (newest first)
    const sortedGuestbooks = [...guestbooks].sort((a, b) => {
        return new Date(b.date) - new Date(a.date);
    });

    console.log('정렬된 방명록:', sortedGuestbooks.length, '개');

    guestbookList.innerHTML = sortedGuestbooks.map(guestbook => {
        const isOwner = currentUser && (currentUser.uid === guestbook.userId || currentUser.isAdmin);
        const avatarInitial = getAvatarInitial(guestbook.author);
        const timeAgo = getTimeAgo(guestbook.date);
        const formattedDate = formatDate(guestbook.date);
        // XSS 방지를 위해 메시지 이스케이프 처리
        const safeMessage = (guestbook.message || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;')
            .replace(/\n/g, '<br>');
        
        return `
            <div class="guestbook-item" data-id="${guestbook.id}">
                <div class="guestbook-header">
                    <div class="guestbook-author">
                        <div class="author-avatar">${avatarInitial}</div>
                        <div class="author-info">
                            <div class="author-name">
                                ${guestbook.author || 'N/A'}
                                ${guestbook.isAdmin ? '<span class="admin-badge">관리자</span>' : ''}
                            </div>
                            <div class="guestbook-date" title="${formattedDate}">${timeAgo}</div>
                        </div>
                    </div>
                    ${isOwner ? `
                        <div class="guestbook-actions">
                            <button class="edit-btn" onclick="editGuestbook('${guestbook.id}')" title="수정">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="delete-btn" onclick="deleteGuestbook('${guestbook.id}')" title="삭제">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    ` : ''}
                </div>
                <div class="guestbook-content">
                    <div class="guestbook-message">${safeMessage}</div>
                </div>
            </div>
        `;
    }).join('');
    
    console.log('방명록 렌더링 완료');
}

// Add guestbook
function addGuestbook(message) {
    // 현재 사용자 정보 다시 확인
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    
    console.log('addGuestbook 호출됨, currentUser:', currentUser, 'message:', message);
    
    if (!currentUser) {
        alert('로그인이 필요합니다. 로그인 후 방명록을 작성할 수 있습니다.');
        const loginBtn = document.getElementById('loginBtn');
        if (loginBtn) loginBtn.click();
        return false;
    }

    // 로그인한 사용자의 이름 사용 (자동 입력)
    const authorName = currentUser.name;
    
    if (!authorName) {
        alert('사용자 정보를 확인할 수 없습니다. 다시 로그인해주세요.');
        return false;
    }

    // Firebase 참조 다시 확인 및 초기화
    const db = typeof database !== 'undefined' ? database : (typeof window !== 'undefined' && window.firebaseDatabase);
    
    if (!db) {
        alert('Firebase가 초기화되지 않았습니다. 페이지를 새로고침해주세요.');
        console.error('Firebase database 인스턴스를 찾을 수 없습니다.');
        return false;
    }
    
    // guestbooksRef 다시 초기화
    if (!guestbooksRef) {
        guestbooksRef = db.ref('guestbooks');
        console.log('guestbooksRef 재초기화 완료');
    }

    const newGuestbook = {
        author: authorName,
        userId: currentUser.uid,
        message: message.trim(),
        date: new Date().toISOString(),
        isAdmin: currentUser.isAdmin || false
    };

    console.log('새 방명록 생성:', newGuestbook);
    console.log('guestbooksRef:', guestbooksRef);
    console.log('Database URL:', db.app.options.databaseURL);

    guestbooksRef.push(newGuestbook)
        .then((ref) => {
            console.log('방명록 작성 성공, 키:', ref.key);
            console.log('저장된 경로:', ref.toString());
            // 메시지 입력 필드 초기화
            if (messageInput) {
                messageInput.value = '';
            }
        })
        .catch((error) => {
            console.error('방명록 작성 실패:', error);
            console.error('오류 코드:', error.code);
            console.error('오류 메시지:', error.message);
            alert('방명록 저장에 실패했습니다: ' + error.message);
            return false;
        });
    
    return true;
}

// Edit guestbook
function editGuestbook(id) {
    const guestbook = guestbooks.find(g => g.id === id);
    if (!guestbook) return;

    if (!currentUser || (currentUser.uid !== guestbook.userId && !currentUser.isAdmin)) {
        alert('수정 권한이 없습니다.');
        return;
    }

    const newMessage = prompt('수정할 내용을 입력하세요:', guestbook.message);
    if (newMessage === null) return;

    if (newMessage.trim() === '') {
        alert('내용을 입력해주세요.');
        return;
    }

    if (!guestbooksRef) {
        alert('Firebase가 초기화되지 않았습니다.');
        return;
    }

    guestbooksRef.child(id).update({
        message: newMessage.trim(),
        date: new Date().toISOString()
    }).then(() => {
        console.log('방명록 수정 성공');
    }).catch((error) => {
        console.error('방명록 수정 실패:', error);
        alert('방명록 수정에 실패했습니다. 다시 시도해주세요.');
    });
}

// Delete guestbook
function deleteGuestbook(id) {
    const guestbook = guestbooks.find(g => g.id === id);
    if (!guestbook) return;

    if (!currentUser || (currentUser.uid !== guestbook.userId && !currentUser.isAdmin)) {
        alert('삭제 권한이 없습니다.');
        return;
    }

    if (!confirm('정말 삭제하시겠습니까?')) return;

    if (!guestbooksRef) {
        alert('Firebase가 초기화되지 않았습니다.');
        return;
    }

    guestbooksRef.child(id).remove()
        .then(() => {
            console.log('방명록 삭제 성공');
        })
        .catch((error) => {
            console.error('방명록 삭제 실패:', error);
            alert('방명록 삭제에 실패했습니다. 다시 시도해주세요.');
        });
}

// Function to update UI when user logs in/out
function updateCommunityUI() {
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    updateAuthorNameField();
    renderGuestbooks();
}

// Event Listeners
function setupEventListeners() {
    // DOM 요소 다시 가져오기
    getDOMElements();
    
    if (guestbookForm) {
        guestbookForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            console.log('Form 제출 이벤트 발생');
            
            // DOM 요소 다시 가져오기 (동적으로 변경될 수 있음)
            messageInput = document.getElementById('message');
            
            // 현재 사용자 정보 다시 확인
            currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
            
            if (!currentUser) {
                alert('로그인이 필요합니다. 로그인 후 방명록을 작성할 수 있습니다.');
                const loginBtn = document.getElementById('loginBtn');
                if (loginBtn) loginBtn.click();
                return;
            }

            // 이름은 currentUser에서 직접 가져오기 (자동 입력)
            if (!currentUser || !currentUser.name) {
                alert('사용자 정보를 확인할 수 없습니다. 다시 로그인해주세요.');
                return;
            }

            const message = messageInput ? messageInput.value.trim() : '';
            if (!message) {
                alert('내용을 입력해주세요.');
                return;
            }

            console.log('Form 제출, currentUser:', currentUser, 'message:', message);
            
            const result = addGuestbook(message);
            if (result) {
                console.log('방명록 작성 성공');
            } else {
                console.error('방명록 작성 실패');
            }
        });
    }

    if (loginFromFormBtn) {
        loginFromFormBtn.addEventListener('click', () => {
            const loginBtn = document.getElementById('loginBtn');
            if (loginBtn) loginBtn.click();
        });
    }
}

// Firebase 초기화 대기 함수
function waitForFirebaseCommunity(callback, maxAttempts = 20, attempt = 0) {
    const db = typeof database !== 'undefined' ? database : (typeof window !== 'undefined' && window.firebaseDatabase);
    const authInstance = typeof auth !== 'undefined' ? auth : (typeof window !== 'undefined' && window.firebaseAuth);
    
    if (db && authInstance) {
        if (typeof database === 'undefined') database = db;
        if (typeof auth === 'undefined') auth = authInstance;
        guestbooksRef = database.ref('guestbooks');
        console.log('Firebase 초기화 완료 - guestbooksRef 설정됨');
        console.log('Database URL:', db.app ? db.app.options.databaseURL : '앱 정보 없음');
        console.log('guestbooksRef 경로:', guestbooksRef.toString());
        callback();
    } else if (attempt < maxAttempts) {
        setTimeout(() => {
            waitForFirebaseCommunity(callback, maxAttempts, attempt + 1);
        }, 300);
    } else {
        console.error('Firebase 초기화를 기다리는 중 시간 초과.');
    }
}

// Initialize
function initCommunity() {
    // DOM 요소 가져오기
    getDOMElements();
    
    // 이벤트 리스너 설정
    setupEventListeners();
    
    // 초기화: 현재 사용자 정보 가져오기
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    
    console.log('커뮤니티 페이지 초기화, currentUser:', currentUser);
    console.log('DOM 요소 확인:', {
        guestbookForm: !!guestbookForm,
        authorNameInput: !!authorNameInput,
        messageInput: !!messageInput,
        guestbookList: !!guestbookList,
        emptyState: !!emptyState
    });
    
    // 즉시 이름 필드 업데이트 시도 (여러 시점에서)
    setTimeout(() => {
        console.log('첫 번째 이름 필드 업데이트 시도 (100ms)');
        updateAuthorNameField();
    }, 100);
    
    setTimeout(() => {
        console.log('두 번째 이름 필드 업데이트 시도 (300ms)');
        updateAuthorNameField();
    }, 300);
    
    setTimeout(() => {
        console.log('세 번째 이름 필드 업데이트 시도 (600ms)');
        updateAuthorNameField();
    }, 600);
    
    // Firebase 초기화 대기
    waitForFirebaseCommunity(() => {
        // Firebase Auth 상태 감지
        const authInstance = typeof auth !== 'undefined' ? auth : (typeof window !== 'undefined' && window.firebaseAuth);
        const db = typeof database !== 'undefined' ? database : (typeof window !== 'undefined' && window.firebaseDatabase);
        
        if (authInstance && db) {
            // Firebase Auth 상태 변경 감지
            authInstance.onAuthStateChanged((user) => {
                console.log('Firebase Auth 상태 변경:', user ? user.uid : '로그아웃');
                
                if (user) {
                    // 로그인된 사용자 정보 가져오기
                    db.ref('users/' + user.uid).once('value', (snapshot) => {
                        const userData = snapshot.val();
                        if (userData) {
                            currentUser = {
                                email: userData.email || user.email,
                                name: userData.name || '사용자',
                                uid: user.uid,
                                isAdmin: userData.isAdmin === true || userData.isAdmin === 'true' || userData.isAdmin === 1
                            };
                            localStorage.setItem('currentUser', JSON.stringify(currentUser));
                            console.log('Firebase Auth 상태 변경 - currentUser:', currentUser);
                        } else {
                            // 정보가 없으면 기본값으로 설정
                            currentUser = {
                                email: user.email,
                                name: user.email.split('@')[0],
                                uid: user.uid,
                                isAdmin: false
                            };
                            localStorage.setItem('currentUser', JSON.stringify(currentUser));
                        }
                        
                        // 이름 필드 업데이트
                        setTimeout(() => {
                            updateAuthorNameField();
                        }, 100);
                    });
                } else {
                    // 로그아웃 상태
                    currentUser = null;
                    localStorage.removeItem('currentUser');
                    updateAuthorNameField();
                }
            });
        }
        
        // 초기 이름 필드 업데이트
        setTimeout(() => {
            console.log('Firebase 초기화 후 이름 필드 업데이트');
            updateAuthorNameField();
        }, 500);
        
        // 방명록 목록 로드
        loadGuestbooks();
    });

    // 다른 탭에서 로그인/로그아웃 시 업데이트
    window.addEventListener('storage', () => {
        updateCommunityUI();
    });

    // 같은 탭에서 로그인/로그아웃 시 업데이트 (주기적 확인)
    setInterval(() => {
        const newUser = JSON.parse(localStorage.getItem('currentUser')) || null;
        const currentUserStr = JSON.stringify(currentUser);
        const newUserStr = JSON.stringify(newUser);
        
        if (currentUserStr !== newUserStr) {
            console.log('사용자 상태 변경 감지, 업데이트');
            currentUser = newUser;
            updateAuthorNameField();
        } else if (newUser && newUser.name) {
            // 사용자 정보가 있는데 이름 필드가 비어있으면 업데이트
            const nameInput = document.getElementById('authorName');
            if (nameInput && !nameInput.value) {
                console.log('이름 필드가 비어있어서 업데이트');
                updateAuthorNameField();
            }
        }
    }, 500);

    // 커스텀 이벤트 리스너
    window.addEventListener('userLogin', (e) => {
        console.log('userLogin 이벤트 수신', e.detail);
        
        // 즉시 localStorage에서 확인
        if (e.detail && e.detail.name) {
            currentUser = e.detail;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            setTimeout(() => {
                updateAuthorNameField();
            }, 50);
        }
        
        // Firebase에서 최신 사용자 정보 가져오기
        const authInstance = typeof auth !== 'undefined' ? auth : (typeof window !== 'undefined' && window.firebaseAuth);
        const db = typeof database !== 'undefined' ? database : (typeof window !== 'undefined' && window.firebaseDatabase);
        
        if (authInstance && authInstance.currentUser && db) {
            db.ref('users/' + authInstance.currentUser.uid).once('value', (snapshot) => {
                const userData = snapshot.val();
                if (userData) {
                    currentUser = {
                        email: userData.email || authInstance.currentUser.email,
                        name: userData.name || '사용자',
                        uid: authInstance.currentUser.uid,
                        isAdmin: userData.isAdmin === true || userData.isAdmin === 'true' || userData.isAdmin === 1
                    };
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                    console.log('Firebase에서 사용자 정보 재로드:', currentUser);
                } else if (e.detail) {
                    currentUser = e.detail;
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                }
                setTimeout(() => {
                    updateAuthorNameField();
                }, 100);
            });
        } else if (e.detail) {
            currentUser = e.detail;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            setTimeout(() => {
                updateAuthorNameField();
            }, 100);
        }
        
        // 추가 안전장치
        setTimeout(() => {
            updateAuthorNameField();
        }, 300);
        setTimeout(() => {
            updateAuthorNameField();
        }, 600);
    });
    
    window.addEventListener('userLogout', () => {
        console.log('userLogout 이벤트 수신');
        currentUser = null;
        updateCommunityUI();
    });

    // 시간 표시 주기적 업데이트 (1분마다)
    setInterval(() => {
        renderGuestbooks();
    }, 60000);
    
    // 페이지 포커스 시 사용자 정보 다시 확인
    window.addEventListener('focus', () => {
        updateCommunityUI();
    });
}

// DOM이 로드되면 초기화
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCommunity);
} else {
    // DOM이 이미 로드된 경우 즉시 실행
    initCommunity();
}

// Make functions global for onclick handlers
window.editGuestbook = editGuestbook;
window.deleteGuestbook = deleteGuestbook;
