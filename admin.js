// Admin Page Management System
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let deleteCallback = null;
let deleteType = null;
let deleteId = null;

// DOM Elements
const adminWarning = document.getElementById('adminWarning');
const adminTabs = document.querySelectorAll('.admin-tab');
const tabContents = document.querySelectorAll('.admin-tab-content');
const usersList = document.getElementById('usersList');
const noticesList = document.getElementById('noticesList');
const materialsList = document.getElementById('materialsList');
const guestbooksList = document.getElementById('guestbooksList');
const deleteModal = document.getElementById('deleteModal');
const closeDeleteModal = document.getElementById('closeDeleteModal');
const cancelDelete = document.getElementById('cancelDelete');
const confirmDelete = document.getElementById('confirmDelete');
const deleteMessage = document.getElementById('deleteMessage');
const viewModal = document.getElementById('viewModal');
const closeViewModal = document.getElementById('closeViewModal');

// Check admin access
function checkAdminAccess() {
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    
    if (!currentUser || !currentUser.isAdmin) {
        adminWarning.style.display = 'flex';
        document.querySelector('.admin-tabs').style.display = 'none';
        document.querySelectorAll('.admin-tab-content').forEach(tab => {
            tab.style.display = 'none';
        });
        return false;
    }
    
    adminWarning.style.display = 'none';
    document.querySelector('.admin-tabs').style.display = 'flex';
    return true;
}

// Tab switching
adminTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const targetTab = tab.getAttribute('data-tab');
        
        // Remove active class from all tabs and contents
        adminTabs.forEach(t => t.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        
        // Add active class to clicked tab and corresponding content
        tab.classList.add('active');
        document.getElementById(`${targetTab}Tab`).classList.add('active');
        
        // Load data for the selected tab
        loadTabData(targetTab);
    });
});

// Load data for specific tab
function loadTabData(tab) {
    switch(tab) {
        case 'users':
            loadUsers();
            break;
        case 'notices':
            loadNotices();
            break;
        case 'materials':
            loadMaterials();
            break;
        case 'guestbooks':
            loadGuestbooks();
            break;
    }
}

// Load users
function loadUsers() {
    if (typeof database === 'undefined') {
        usersList.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: var(--text-light);">Firebase가 초기화되지 않았습니다.</td></tr>';
        return;
    }
    
    database.ref('users').once('value', (snapshot) => {
        const usersData = snapshot.val();
        let users = [];
        
        if (usersData) {
            users = Object.keys(usersData).map(uid => ({
                uid: uid,
                ...usersData[uid]
            }));
        }
        
        document.getElementById('totalUsers').textContent = users.length;
        document.getElementById('totalAdmins').textContent = users.filter(u => u.isAdmin).length;
        
        if (users.length === 0) {
            usersList.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: var(--text-light);">등록된 회원이 없습니다.</td></tr>';
            return;
        }
        
        usersList.innerHTML = users.map(user => `
            <tr>
                <td>${user.email || 'N/A'}</td>
                <td>${user.name || 'N/A'}</td>
                <td>${user.isAdmin ? '<span class="admin-badge">관리자</span>' : '일반 회원'}</td>
                <td>
                    <div class="admin-actions">
                        ${!user.isAdmin ? `
                            <button class="btn-delete" onclick="deleteUser('${user.uid}')">삭제</button>
                        ` : '<span style="color: var(--text-light); font-size: 0.85rem;">관리자는 삭제할 수 없습니다</span>'}
                    </div>
                </td>
            </tr>
        `).join('');
    }).catch((error) => {
        console.error('회원 목록 로드 오류:', error);
        usersList.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: var(--text-light);">회원 목록을 불러오는 중 오류가 발생했습니다.</td></tr>';
    });
}

// Load notices
function loadNotices() {
    if (typeof database === 'undefined') {
        noticesList.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-light);">Firebase가 초기화되지 않았습니다.</td></tr>';
        return;
    }
    
    database.ref('notices').once('value', (snapshot) => {
        const noticesData = snapshot.val();
        let notices = [];
        
        if (noticesData) {
            notices = Object.keys(noticesData).map(key => ({
                id: key,
                ...noticesData[key]
            }));
        }
        
        document.getElementById('totalNotices').textContent = notices.length;
        
        if (notices.length === 0) {
            noticesList.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-light);">등록된 공지사항이 없습니다.</td></tr>';
            return;
        }
        
        // Sort by date (newest first)
        const sortedNotices = [...notices].sort((a, b) => {
            return new Date(b.date) - new Date(a.date);
        });
        
        noticesList.innerHTML = sortedNotices.map(notice => `
            <tr>
                <td class="content-preview">${notice.title || '제목 없음'}</td>
                <td>${notice.author || 'N/A'}</td>
                <td>${notice.date || 'N/A'}</td>
                <td>${notice.views || 0}</td>
                <td>
                    <div class="admin-actions">
                        <button class="btn-view" onclick="viewNotice('${notice.id}')">보기</button>
                        <button class="btn-delete" onclick="deleteNotice('${notice.id}')">삭제</button>
                    </div>
                </td>
            </tr>
        `).join('');
    }).catch((error) => {
        console.error('공지사항 로드 오류:', error);
        noticesList.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-light);">공지사항을 불러오는 중 오류가 발생했습니다.</td></tr>';
    });
}

// Load materials
function loadMaterials() {
    if (typeof database === 'undefined') {
        materialsList.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-light);">Firebase가 초기화되지 않았습니다.</td></tr>';
        return;
    }
    
    database.ref('materials').once('value', (snapshot) => {
        const materialsData = snapshot.val();
        let materials = [];
        
        if (materialsData) {
            materials = Object.keys(materialsData).map(key => ({
                id: key,
                ...materialsData[key]
            }));
        }
        
        document.getElementById('totalMaterials').textContent = materials.length;
        
        if (materials.length === 0) {
            materialsList.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-light);">등록된 수업자료가 없습니다.</td></tr>';
            return;
        }
        
        // Sort by date (newest first)
        const sortedMaterials = [...materials].sort((a, b) => {
            return new Date(b.date) - new Date(a.date);
        });
        
        materialsList.innerHTML = sortedMaterials.map(material => `
            <tr>
                <td class="content-preview">${material.title || '제목 없음'}</td>
                <td>${material.author || 'N/A'}</td>
                <td>${material.date || 'N/A'}</td>
                <td>${material.views || 0}</td>
                <td>
                    <div class="admin-actions">
                        <button class="btn-view" onclick="viewMaterial('${material.id}')">보기</button>
                        <button class="btn-delete" onclick="deleteMaterial('${material.id}')">삭제</button>
                    </div>
                </td>
            </tr>
        `).join('');
    }).catch((error) => {
        console.error('수업자료 로드 오류:', error);
        materialsList.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-light);">수업자료를 불러오는 중 오류가 발생했습니다.</td></tr>';
    });
}

// Load guestbooks
function loadGuestbooks() {
    if (typeof database === 'undefined') {
        guestbooksList.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: var(--text-light);">Firebase가 초기화되지 않았습니다.</td></tr>';
        return;
    }
    
    database.ref('guestbooks').once('value', (snapshot) => {
        const guestbooksData = snapshot.val();
        let guestbooks = [];
        
        if (guestbooksData) {
            guestbooks = Object.keys(guestbooksData).map(key => ({
                id: key,
                ...guestbooksData[key]
            }));
        }
        
        document.getElementById('totalGuestbooks').textContent = guestbooks.length;
        
        if (guestbooks.length === 0) {
            guestbooksList.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: var(--text-light);">등록된 방명록이 없습니다.</td></tr>';
            return;
        }
        
        // Sort by date (newest first)
        const sortedGuestbooks = [...guestbooks].sort((a, b) => {
            return new Date(b.date) - new Date(a.date);
        });
        
        guestbooksList.innerHTML = sortedGuestbooks.map(guestbook => {
            const message = guestbook.message || '';
            const messagePreview = message.length > 50 
                ? message.substring(0, 50) + '...' 
                : message;
            const date = new Date(guestbook.date);
            const formattedDate = `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
            
            return `
                <tr>
                    <td>${guestbook.author || 'N/A'}${guestbook.isAdmin ? ' <span class="admin-badge">관리자</span>' : ''}</td>
                    <td class="content-preview">${messagePreview}</td>
                    <td>${formattedDate}</td>
                    <td>
                        <div class="admin-actions">
                            <button class="btn-view" onclick="viewGuestbook('${guestbook.id}')">보기</button>
                            <button class="btn-delete" onclick="deleteGuestbook('${guestbook.id}')">삭제</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }).catch((error) => {
        console.error('방명록 로드 오류:', error);
        guestbooksList.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: var(--text-light);">방명록을 불러오는 중 오류가 발생했습니다.</td></tr>';
    });
}

// Delete functions
function deleteUser(userUid) {
    if (!confirm('이 회원을 삭제하시겠습니까?')) return;
    
    if (typeof database === 'undefined' || typeof auth === 'undefined') {
        alert('Firebase가 초기화되지 않았습니다.');
        return;
    }
    
    // Firebase Database에서 사용자 정보 삭제
    database.ref('users/' + userUid).remove()
        .then(() => {
            // Firebase Authentication에서도 사용자 삭제 (선택사항)
            // 주의: 이 작업은 관리자 권한이 필요할 수 있습니다.
            console.log('회원 정보 삭제 성공');
            loadUsers();
            alert('회원이 삭제되었습니다.');
        })
        .catch((error) => {
            console.error('회원 삭제 오류:', error);
            alert('회원 삭제에 실패했습니다. 다시 시도해주세요.');
        });
}

function deleteNotice(id) {
    if (!confirm('이 공지사항을 삭제하시겠습니까?')) return;
    
    if (typeof database === 'undefined') {
        alert('Firebase가 초기화되지 않았습니다.');
        return;
    }
    
    database.ref('notices/' + id).remove()
        .then(() => {
            console.log('공지사항 삭제 성공');
            loadNotices();
            alert('공지사항이 삭제되었습니다.');
        })
        .catch((error) => {
            console.error('공지사항 삭제 오류:', error);
            alert('공지사항 삭제에 실패했습니다. 다시 시도해주세요.');
        });
}

function deleteMaterial(id) {
    if (!confirm('이 수업자료를 삭제하시겠습니까?')) return;
    
    if (typeof database === 'undefined') {
        alert('Firebase가 초기화되지 않았습니다.');
        return;
    }
    
    database.ref('materials/' + id).remove()
        .then(() => {
            console.log('수업자료 삭제 성공');
            loadMaterials();
            alert('수업자료가 삭제되었습니다.');
        })
        .catch((error) => {
            console.error('수업자료 삭제 오류:', error);
            alert('수업자료 삭제에 실패했습니다. 다시 시도해주세요.');
        });
}

function deleteGuestbook(id) {
    if (!confirm('이 방명록을 삭제하시겠습니까?')) return;
    
    if (typeof database === 'undefined') {
        alert('Firebase가 초기화되지 않았습니다.');
        return;
    }
    
    database.ref('guestbooks/' + id).remove()
        .then(() => {
            console.log('방명록 삭제 성공');
            loadGuestbooks();
            alert('방명록이 삭제되었습니다.');
        })
        .catch((error) => {
            console.error('방명록 삭제 오류:', error);
            alert('방명록 삭제에 실패했습니다. 다시 시도해주세요.');
        });
}

// View functions
function viewNotice(id) {
    if (typeof database === 'undefined') {
        alert('Firebase가 초기화되지 않았습니다.');
        return;
    }
    
    database.ref('notices/' + id).once('value', (snapshot) => {
        const notice = snapshot.val();
        
        if (!notice) {
            alert('공지사항을 찾을 수 없습니다.');
            return;
        }
        
        document.getElementById('viewTitle').textContent = notice.title || '제목 없음';
        document.getElementById('viewAuthor').innerHTML = `<i class="fas fa-user"></i> ${notice.author || 'N/A'}`;
        document.getElementById('viewDate').innerHTML = `<i class="fas fa-calendar"></i> ${notice.date || 'N/A'}`;
        document.getElementById('viewViews').innerHTML = `<i class="fas fa-eye"></i> ${notice.views || 0}`;
        document.getElementById('viewContent').textContent = notice.content || '';
        
        viewModal.classList.add('active');
    }).catch((error) => {
        console.error('공지사항 조회 오류:', error);
        alert('공지사항을 불러오는 중 오류가 발생했습니다.');
    });
}

function viewMaterial(id) {
    if (typeof database === 'undefined') {
        alert('Firebase가 초기화되지 않았습니다.');
        return;
    }
    
    database.ref('materials/' + id).once('value', (snapshot) => {
        const material = snapshot.val();
        
        if (!material) {
            alert('수업자료를 찾을 수 없습니다.');
            return;
        }
        
        document.getElementById('viewTitle').textContent = material.title || '제목 없음';
        document.getElementById('viewAuthor').innerHTML = `<i class="fas fa-user"></i> ${material.author || 'N/A'}`;
        document.getElementById('viewDate').innerHTML = `<i class="fas fa-calendar"></i> ${material.date || 'N/A'}`;
        document.getElementById('viewViews').innerHTML = `<i class="fas fa-eye"></i> ${material.views || 0}`;
        document.getElementById('viewContent').textContent = material.content || '';
        
        viewModal.classList.add('active');
    }).catch((error) => {
        console.error('수업자료 조회 오류:', error);
        alert('수업자료를 불러오는 중 오류가 발생했습니다.');
    });
}

function viewGuestbook(id) {
    if (typeof database === 'undefined') {
        alert('Firebase가 초기화되지 않았습니다.');
        return;
    }
    
    database.ref('guestbooks/' + id).once('value', (snapshot) => {
        const guestbook = snapshot.val();
        
        if (!guestbook) {
            alert('방명록을 찾을 수 없습니다.');
            return;
        }
        
        const date = new Date(guestbook.date);
        const formattedDate = `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
        
        document.getElementById('viewTitle').textContent = `${guestbook.author || 'N/A'}님의 방명록`;
        document.getElementById('viewAuthor').innerHTML = `<i class="fas fa-user"></i> ${guestbook.author || 'N/A'}${guestbook.isAdmin ? ' <span class="admin-badge">관리자</span>' : ''}`;
        document.getElementById('viewDate').innerHTML = `<i class="fas fa-calendar"></i> ${formattedDate}`;
        document.getElementById('viewViews').innerHTML = '';
        document.getElementById('viewContent').textContent = guestbook.message || '';
        
        viewModal.classList.add('active');
    }).catch((error) => {
        console.error('방명록 조회 오류:', error);
        alert('방명록을 불러오는 중 오류가 발생했습니다.');
    });
}

// Modal close
if (closeViewModal) {
    closeViewModal.addEventListener('click', () => {
        viewModal.classList.remove('active');
    });
}

window.addEventListener('click', (e) => {
    if (e.target === viewModal) {
        viewModal.classList.remove('active');
    }
});

// Make functions global
window.deleteUser = deleteUser;
window.deleteNotice = deleteNotice;
window.deleteMaterial = deleteMaterial;
window.deleteGuestbook = deleteGuestbook;
window.viewNotice = viewNotice;
window.viewMaterial = viewMaterial;
window.viewGuestbook = viewGuestbook;

// Firebase 초기화 대기 함수
function waitForFirebaseAdmin(callback, maxAttempts = 20, attempt = 0) {
    const db = typeof database !== 'undefined' ? database : (typeof window !== 'undefined' && window.firebaseDatabase);
    
    if (db) {
        if (typeof database === 'undefined') database = db;
        callback();
    } else if (attempt < maxAttempts) {
        setTimeout(() => {
            waitForFirebaseAdmin(callback, maxAttempts, attempt + 1);
        }, 300);
    } else {
        console.error('Firebase 초기화를 기다리는 중 시간 초과.');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Firebase 초기화 대기
    waitForFirebaseAdmin(() => {
        // Check admin access
        if (!checkAdminAccess()) {
            return;
        }
        
        // Load initial tab data
        loadUsers();
        
        // Listen for user changes
        setInterval(() => {
            const newUser = JSON.parse(localStorage.getItem('currentUser')) || null;
            if (JSON.stringify(newUser) !== JSON.stringify(currentUser)) {
                currentUser = newUser;
                checkAdminAccess();
            }
        }, 500);
        
        // Listen for custom events
        window.addEventListener('userLogout', () => {
            checkAdminAccess();
        });
    });
});

