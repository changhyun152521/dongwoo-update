// Notice Management System with Firebase
let notices = [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let editingNoticeId = null;

// Firebase Database Reference
let noticesRef;
if (typeof database !== 'undefined') {
    noticesRef = database.ref('notices');
} else {
    console.error('Firebase database가 초기화되지 않았습니다.');
}

// DOM Elements (초기화 시점에 가져오기)
let writeBtn;
let writeModal;
let closeWriteModal;
let writeForm;
let cancelWrite;
let noticeList;
let noticeEmpty;
let viewModal;
let closeViewModal;
let editBtn;
let deleteBtn;

// DOM 요소 가져오기 함수
function getDOMElements() {
    writeBtn = document.getElementById('writeBtn');
    writeModal = document.getElementById('writeModal');
    closeWriteModal = document.getElementById('closeWriteModal');
    writeForm = document.getElementById('writeForm');
    cancelWrite = document.getElementById('cancelWrite');
    noticeList = document.getElementById('noticeList');
    noticeEmpty = document.getElementById('noticeEmpty');
    viewModal = document.getElementById('viewModal');
    closeViewModal = document.getElementById('closeViewModal');
    editBtn = document.getElementById('editBtn');
    deleteBtn = document.getElementById('deleteBtn');
}

// Check if user is admin and show write button
function checkAdminAccess() {
    // DOM 요소 다시 가져오기 (안전장치)
    if (!writeBtn) {
        writeBtn = document.getElementById('writeBtn');
    }
    
    if (!writeBtn) {
        console.warn('writeBtn 요소를 찾을 수 없습니다.');
        return;
    }
    
    // currentUser 다시 로드
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
        } catch (e) {
            console.error('currentUser 파싱 오류:', e);
            currentUser = null;
        }
    } else {
        currentUser = null;
    }
    
    // isAdmin을 명시적으로 boolean으로 변환
    const isAdmin = currentUser && (currentUser.isAdmin === true || currentUser.isAdmin === 'true' || currentUser.isAdmin === 1);
    
    console.log('checkAdminAccess 호출');
    console.log('- currentUser:', currentUser);
    console.log('- currentUser.isAdmin:', currentUser ? currentUser.isAdmin : 'null');
    console.log('- isAdmin (계산된 값):', isAdmin);
    console.log('- writeBtn 존재:', !!writeBtn);
    
    if (isAdmin) {
        writeBtn.style.display = 'flex';
        writeBtn.style.visibility = 'visible';
        writeBtn.style.opacity = '1';
        writeBtn.removeAttribute('hidden');
        console.log('✅ 관리자 권한 확인 - 글쓰기 버튼 표시');
    } else {
        writeBtn.style.display = 'none';
        writeBtn.style.visibility = 'hidden';
        writeBtn.setAttribute('hidden', 'true');
        console.log('❌ 관리자 권한 없음 - 글쓰기 버튼 숨김');
    }
}

// Format date
function formatDate(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
}

// Load notices from Firebase
function loadNotices() {
    if (!noticesRef) {
        console.error('Firebase noticesRef가 초기화되지 않았습니다.');
        return;
    }
    
    noticesRef.on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            // Firebase에서 가져온 데이터를 배열로 변환
            notices = Object.keys(data).map(key => ({
                id: key,
                ...data[key]
            }));
        } else {
            notices = [];
        }
        renderNotices();
    }, (error) => {
        console.error('공지사항 로드 오류:', error);
        alert('공지사항을 불러오는 중 오류가 발생했습니다.');
    });
}

// Render notice list
function renderNotices() {
    if (notices.length === 0) {
        noticeList.innerHTML = '';
        noticeEmpty.style.display = 'block';
        return;
    }

    noticeEmpty.style.display = 'none';
    
    // Sort by date (newest first) - dateISO 또는 date 사용
    const sortedNotices = [...notices].sort((a, b) => {
        const dateA = a.dateISO ? new Date(a.dateISO) : (a.date ? new Date(a.date) : new Date(0));
        const dateB = b.dateISO ? new Date(b.dateISO) : (b.date ? new Date(b.date) : new Date(0));
        return dateB - dateA;
    });

    noticeList.innerHTML = sortedNotices.map(notice => {
        const displayDate = notice.date || (notice.dateISO ? formatDate(new Date(notice.dateISO)) : '날짜 없음');
        const safeTitle = (notice.title || '제목 없음')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
        const safeAuthor = (notice.author || 'N/A')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
        
        return `
            <tr data-id="${notice.id}" class="notice-row">
                <td class="col-date">${displayDate}</td>
                <td class="col-title">${safeTitle}</td>
                <td class="col-author">${safeAuthor}</td>
                <td class="col-views">${notice.views || 0}</td>
            </tr>
        `;
    }).join('');

    // Add click event to rows for viewing notice details
    noticeList.querySelectorAll('tr.notice-row').forEach(row => {
        row.addEventListener('click', (e) => {
            // Don't trigger if clicking on action buttons
            if (e.target.closest('button')) return;
            const id = row.getAttribute('data-id');
            viewNotice(id);
        });
    });
}

// View notice
function viewNotice(id) {
    const notice = notices.find(n => n.id === id);
    if (!notice) {
        // Firebase에서 직접 가져오기 시도
        if (noticesRef) {
            noticesRef.child(id).once('value', (snapshot) => {
                const noticeData = snapshot.val();
                if (noticeData) {
                    displayNotice({ id: id, ...noticeData });
                } else {
                    alert('공지사항을 찾을 수 없습니다.');
                }
            });
        }
        return;
    }

    displayNotice(notice);
}

function displayNotice(notice) {
    // Increase views
    const newViews = (notice.views || 0) + 1;
    
    if (noticesRef) {
        noticesRef.child(notice.id).update({ views: newViews }).then(() => {
            notice.views = newViews;
        }).catch((error) => {
            console.error('조회수 업데이트 실패:', error);
        });
    }

    // Show modal
    const displayDate = notice.date || (notice.dateISO ? formatDate(new Date(notice.dateISO)) : '날짜 없음');
    document.getElementById('viewTitle').textContent = notice.title || '제목 없음';
    document.getElementById('viewAuthor').innerHTML = `<i class="fas fa-user"></i> ${notice.author || 'N/A'}`;
    document.getElementById('viewDate').innerHTML = `<i class="fas fa-calendar"></i> ${displayDate}`;
    document.getElementById('viewViews').innerHTML = `<i class="fas fa-eye"></i> ${newViews}`;
    
    // 내용 표시 (줄바꿈 처리)
    const content = (notice.content || '').replace(/\n/g, '<br>');
    document.getElementById('viewContent').innerHTML = content;

    // Show edit/delete buttons if admin
    if (currentUser && currentUser.isAdmin) {
        document.getElementById('viewActions').style.display = 'flex';
        editBtn.onclick = () => editNotice(notice.id);
        deleteBtn.onclick = () => deleteNotice(notice.id);
    } else {
        document.getElementById('viewActions').style.display = 'none';
    }

    viewModal.classList.add('active');
}

// Edit notice
function editNotice(id) {
    const notice = notices.find(n => n.id === id);
    if (!notice) return;

    editingNoticeId = id;
    document.getElementById('noticeTitle').value = notice.title;
    document.getElementById('noticeContent').value = notice.content;
    writeModal.classList.add('active');
    viewModal.classList.remove('active');
}

// Delete notice
function deleteNotice(id) {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    if (noticesRef) {
        noticesRef.child(id).remove().then(() => {
            console.log('공지사항 삭제 성공');
            viewModal.classList.remove('active');
        }).catch((error) => {
            console.error('공지사항 삭제 실패:', error);
            alert('공지사항 삭제에 실패했습니다. 다시 시도해주세요.');
        });
    }
}

// Save notice
function saveNotice(title, content) {
    // Firebase 참조 다시 확인 및 초기화
    const db = typeof database !== 'undefined' ? database : (typeof window !== 'undefined' && window.firebaseDatabase);
    
    if (!db) {
        alert('Firebase가 초기화되지 않았습니다. 페이지를 새로고침해주세요.');
        console.error('Firebase database 인스턴스를 찾을 수 없습니다.');
        return;
    }
    
    // noticesRef 다시 초기화
    if (!noticesRef) {
        noticesRef = db.ref('notices');
        console.log('noticesRef 재초기화 완료');
    }
    
    // 관리자 권한 확인
    if (!currentUser || !currentUser.isAdmin) {
        alert('관리자만 게시글을 작성할 수 있습니다.');
        return;
    }
    
    console.log('공지사항 저장 시도:', { title, content, author: currentUser.name });
    console.log('noticesRef:', noticesRef);
    console.log('Database URL:', db.app ? db.app.options.databaseURL : '앱 정보 없음');
    
    if (editingNoticeId) {
        // Update existing notice
        const updates = {
            title: title,
            content: content,
            date: formatDate(new Date()),
            updatedAt: new Date().toISOString()
        };
        
        noticesRef.child(editingNoticeId).update(updates).then(() => {
            console.log('공지사항 수정 성공');
            editingNoticeId = null;
            writeModal.classList.remove('active');
            alert('공지사항이 수정되었습니다.');
        }).catch((error) => {
            console.error('공지사항 수정 실패:', error);
            console.error('오류 코드:', error.code);
            console.error('오류 메시지:', error.message);
            alert('공지사항 수정에 실패했습니다: ' + error.message);
        });
    } else {
        // Create new notice
        const newNotice = {
            title: title,
            content: content,
            author: currentUser.name,
            authorEmail: currentUser.email,
            date: formatDate(new Date()),
            dateISO: new Date().toISOString(),
            views: 0,
            createdAt: firebase.database.ServerValue.TIMESTAMP
        };
        
        console.log('새 공지사항 데이터:', newNotice);
        
        noticesRef.push(newNotice).then((ref) => {
            console.log('공지사항 작성 성공, 키:', ref.key);
            console.log('저장된 경로:', ref.toString());
            writeModal.classList.remove('active');
            writeForm.reset();
            alert('공지사항이 등록되었습니다.');
        }).catch((error) => {
            console.error('공지사항 작성 실패:', error);
            console.error('오류 코드:', error.code);
            console.error('오류 메시지:', error.message);
            alert('공지사항 작성에 실패했습니다: ' + error.message);
        });
    }
}

// Event Listeners
if (writeBtn) {
    writeBtn.addEventListener('click', () => {
        if (!currentUser || !currentUser.isAdmin) {
            alert('관리자만 게시글을 작성할 수 있습니다.');
            return;
        }
        editingNoticeId = null;
        document.getElementById('noticeTitle').value = '';
        document.getElementById('noticeContent').value = '';
        writeModal.classList.add('active');
    });
}

    if (closeWriteModal) {
        closeWriteModal.addEventListener('click', () => {
            writeModal.classList.remove('active');
            editingNoticeId = null;
        });
    }

    if (cancelWrite) {
        cancelWrite.addEventListener('click', () => {
            writeModal.classList.remove('active');
            editingNoticeId = null;
        });
    }

    if (writeForm) {
        writeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // currentUser 다시 확인
            currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
            
            // 관리자 권한 확인
            if (!currentUser || !currentUser.isAdmin) {
                alert('관리자만 게시글을 작성할 수 있습니다.');
                return;
            }
            
            const title = document.getElementById('noticeTitle').value.trim();
            const content = document.getElementById('noticeContent').value.trim();

            if (!title || !content) {
                alert('제목과 내용을 모두 입력해주세요.');
                return;
            }

            saveNotice(title, content);
            writeForm.reset();
        });
    }

    if (closeViewModal) {
        closeViewModal.addEventListener('click', () => {
            viewModal.classList.remove('active');
        });
    }
}

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === writeModal) {
        writeModal.classList.remove('active');
        editingNoticeId = null;
    }
    if (e.target === viewModal) {
        viewModal.classList.remove('active');
    }
});

// Update admin access when user logs in/out
function updateAdminAccess() {
    // currentUser 다시 로드
    const savedUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    if (savedUser) {
        currentUser = savedUser;
    }
    console.log('updateAdminAccess 호출 - currentUser:', currentUser);
    console.log('currentUser.isAdmin:', currentUser ? currentUser.isAdmin : 'null');
    
    // DOM 요소 다시 가져오기
    if (!writeBtn) {
        getDOMElements();
    }
    
    checkAdminAccess();
}

// Firebase 초기화 대기 함수
function waitForFirebaseNotice(callback, maxAttempts = 20, attempt = 0) {
    const db = typeof database !== 'undefined' ? database : (typeof window !== 'undefined' && window.firebaseDatabase);
    const authInstance = typeof auth !== 'undefined' ? auth : (typeof window !== 'undefined' && window.firebaseAuth);
    
    if (db) {
        if (typeof database === 'undefined') database = db;
        if (typeof auth === 'undefined' && authInstance) auth = authInstance;
        noticesRef = database.ref('notices');
        console.log('Firebase 초기화 완료 - noticesRef 설정됨');
        console.log('Database URL:', db.app ? db.app.options.databaseURL : '앱 정보 없음');
        console.log('noticesRef 경로:', noticesRef.toString());
        callback();
    } else if (attempt < maxAttempts) {
        setTimeout(() => {
            waitForFirebaseNotice(callback, maxAttempts, attempt + 1);
        }, 300);
    } else {
        console.error('Firebase 초기화를 기다리는 중 시간 초과.');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // DOM 요소 가져오기
    getDOMElements();
    
    // 이벤트 리스너 설정
    setupEventListeners();
    
    // Get current user from localStorage
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    console.log('공지사항 페이지 초기화 - currentUser:', currentUser);
    console.log('writeBtn 요소:', writeBtn);
    
    // Firebase 초기화 대기
    waitForFirebaseNotice(() => {
        // Firebase Auth에서 현재 사용자 확인
        const authInstance = typeof auth !== 'undefined' ? auth : (typeof window !== 'undefined' && window.firebaseAuth);
        const db = typeof database !== 'undefined' ? database : (typeof window !== 'undefined' && window.firebaseDatabase);
        
        if (authInstance && authInstance.currentUser && db) {
            // Firebase에서 최신 사용자 정보 가져오기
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
                    console.log('Firebase에서 사용자 정보 로드:', currentUser);
                }
                checkAdminAccess();
                loadNotices();
            });
        } else {
            // Firebase Auth가 없으면 localStorage에서 가져온 정보 사용
            checkAdminAccess();
            loadNotices();
        }
    });

    // Listen for login/logout events from other tabs
    window.addEventListener('storage', () => {
        updateAdminAccess();
    });

    // Check user status periodically (for same-tab login/logout)
    setInterval(() => {
        const newUser = JSON.parse(localStorage.getItem('currentUser')) || null;
        if (JSON.stringify(newUser) !== JSON.stringify(currentUser)) {
            console.log('사용자 상태 변경 감지 - 업데이트');
            updateAdminAccess();
        }
    }, 500);

    // Listen for custom login/logout events
    window.addEventListener('userLogin', (e) => {
        console.log('userLogin 이벤트 수신', e.detail);
        
        // Firebase에서 최신 사용자 정보 가져오기
        if (typeof auth !== 'undefined' && auth.currentUser) {
            const user = auth.currentUser;
            const db = typeof database !== 'undefined' ? database : (typeof window !== 'undefined' && window.firebaseDatabase);
            
            if (db) {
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
                        console.log('Firebase에서 사용자 정보 재로드:', currentUser);
                        updateAdminAccess();
                    } else if (e.detail) {
                        // 이벤트에서 받은 정보 사용
                        currentUser = e.detail;
                        localStorage.setItem('currentUser', JSON.stringify(currentUser));
                        updateAdminAccess();
                    }
                });
            } else if (e.detail) {
                // Firebase가 없으면 이벤트에서 받은 정보 사용
                currentUser = e.detail;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                updateAdminAccess();
            }
        } else if (e.detail) {
            // Auth가 없으면 이벤트에서 받은 정보 사용
            currentUser = e.detail;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            updateAdminAccess();
        }
        
        // 추가 안전장치
        setTimeout(() => {
            updateAdminAccess();
        }, 300);
        setTimeout(() => {
            updateAdminAccess();
        }, 600);
    });
    window.addEventListener('userLogout', () => {
        console.log('userLogout 이벤트 수신');
        currentUser = null;
        updateAdminAccess();
    });
    
    // 페이지 포커스 시 사용자 정보 다시 확인
    window.addEventListener('focus', () => {
        updateAdminAccess();
    });
});
