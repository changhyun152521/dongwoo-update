// Materials Management System with Firebase
let materials = [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let editingMaterialId = null;

// Firebase Database Reference
let materialsRef;
if (typeof database !== 'undefined') {
    materialsRef = database.ref('materials');
} else {
    console.error('Firebase database가 초기화되지 않았습니다.');
}

// DOM Elements (초기화 시점에 가져오기)
let writeBtn;
let writeModal;
let closeWriteModal;
let writeForm;
let cancelWrite;
let materialsList;
let materialsEmpty;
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
    materialsList = document.getElementById('materialsList');
    materialsEmpty = document.getElementById('materialsEmpty');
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

// Load materials from Firebase
function loadMaterials() {
    if (!materialsRef) {
        console.error('Firebase materialsRef가 초기화되지 않았습니다.');
        return;
    }
    
    materialsRef.on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            // Firebase에서 가져온 데이터를 배열로 변환
            materials = Object.keys(data).map(key => ({
                id: key,
                ...data[key]
            }));
        } else {
            materials = [];
        }
        renderMaterials();
    }, (error) => {
        console.error('수업자료 로드 오류:', error);
        alert('수업자료를 불러오는 중 오류가 발생했습니다.');
    });
}

// Render materials list
function renderMaterials() {
    if (materials.length === 0) {
        materialsList.innerHTML = '';
        materialsEmpty.style.display = 'block';
        return;
    }

    materialsEmpty.style.display = 'none';
    
    // Sort by date (newest first) - dateISO 또는 date 사용
    const sortedMaterials = [...materials].sort((a, b) => {
        const dateA = a.dateISO ? new Date(a.dateISO) : (a.date ? new Date(a.date) : new Date(0));
        const dateB = b.dateISO ? new Date(b.dateISO) : (b.date ? new Date(b.date) : new Date(0));
        return dateB - dateA;
    });

    materialsList.innerHTML = sortedMaterials.map(material => {
        const displayDate = material.date || (material.dateISO ? formatDate(new Date(material.dateISO)) : '날짜 없음');
        const safeTitle = (material.title || '제목 없음')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
        const safeAuthor = (material.author || 'N/A')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
        
        return `
            <tr data-id="${material.id}" class="material-row">
                <td class="col-date">${displayDate}</td>
                <td class="col-title">${safeTitle}</td>
                <td class="col-author">${safeAuthor}</td>
                <td class="col-views">${material.views || 0}</td>
            </tr>
        `;
    }).join('');

    // Add click event to rows for viewing material details
    materialsList.querySelectorAll('tr.material-row').forEach(row => {
        row.addEventListener('click', (e) => {
            // Don't trigger if clicking on action buttons
            if (e.target.closest('button')) return;
            const id = row.getAttribute('data-id');
            viewMaterial(id);
        });
    });
}

// View material
function viewMaterial(id) {
    const material = materials.find(m => m.id === id);
    if (!material) {
        // Firebase에서 직접 가져오기 시도
        if (materialsRef) {
            materialsRef.child(id).once('value', (snapshot) => {
                const materialData = snapshot.val();
                if (materialData) {
                    displayMaterial({ id: id, ...materialData });
                } else {
                    alert('수업자료를 찾을 수 없습니다.');
                }
            });
        }
        return;
    }

    displayMaterial(material);
}

function displayMaterial(material) {
    // Increase views
    const newViews = (material.views || 0) + 1;
    
    if (materialsRef) {
        materialsRef.child(material.id).update({ views: newViews }).then(() => {
            material.views = newViews;
        }).catch((error) => {
            console.error('조회수 업데이트 실패:', error);
        });
    }

    // Show modal
    const displayDate = material.date || (material.dateISO ? formatDate(new Date(material.dateISO)) : '날짜 없음');
    document.getElementById('viewTitle').textContent = material.title || '제목 없음';
    document.getElementById('viewAuthor').innerHTML = `<i class="fas fa-user"></i> ${material.author || 'N/A'}`;
    document.getElementById('viewDate').innerHTML = `<i class="fas fa-calendar"></i> ${displayDate}`;
    document.getElementById('viewViews').innerHTML = `<i class="fas fa-eye"></i> ${newViews}`;
    
    // 내용 표시 (줄바꿈 처리)
    const content = (material.content || '').replace(/\n/g, '<br>');
    document.getElementById('viewContent').innerHTML = content;

    // Show edit/delete buttons if admin
    if (currentUser && currentUser.isAdmin) {
        document.getElementById('viewActions').style.display = 'flex';
        editBtn.onclick = () => editMaterial(material.id);
        deleteBtn.onclick = () => deleteMaterial(material.id);
    } else {
        document.getElementById('viewActions').style.display = 'none';
    }

    viewModal.classList.add('active');
}

// Edit material
function editMaterial(id) {
    const material = materials.find(m => m.id === id);
    if (!material) return;

    editingMaterialId = id;
    document.getElementById('materialTitle').value = material.title;
    document.getElementById('materialContent').value = material.content;
    writeModal.classList.add('active');
    viewModal.classList.remove('active');
}

// Delete material
function deleteMaterial(id) {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    if (materialsRef) {
        materialsRef.child(id).remove().then(() => {
            console.log('수업자료 삭제 성공');
            viewModal.classList.remove('active');
        }).catch((error) => {
            console.error('수업자료 삭제 실패:', error);
            alert('수업자료 삭제에 실패했습니다. 다시 시도해주세요.');
        });
    }
}

// Save material
function saveMaterial(title, content) {
    // Firebase 참조 다시 확인 및 초기화
    const db = typeof database !== 'undefined' ? database : (typeof window !== 'undefined' && window.firebaseDatabase);
    
    if (!db) {
        alert('Firebase가 초기화되지 않았습니다. 페이지를 새로고침해주세요.');
        console.error('Firebase database 인스턴스를 찾을 수 없습니다.');
        return;
    }
    
    // materialsRef 다시 초기화
    if (!materialsRef) {
        materialsRef = db.ref('materials');
        console.log('materialsRef 재초기화 완료');
    }
    
    // 관리자 권한 확인
    if (!currentUser || !currentUser.isAdmin) {
        alert('관리자만 게시글을 작성할 수 있습니다.');
        return;
    }
    
    console.log('수업자료 저장 시도:', { title, content, author: currentUser.name });
    console.log('materialsRef:', materialsRef);
    console.log('Database URL:', db.app ? db.app.options.databaseURL : '앱 정보 없음');
    
    if (editingMaterialId) {
        // Update existing material
        const updates = {
            title: title,
            content: content,
            date: formatDate(new Date()),
            updatedAt: new Date().toISOString()
        };
        
        materialsRef.child(editingMaterialId).update(updates).then(() => {
            console.log('수업자료 수정 성공');
            editingMaterialId = null;
            writeModal.classList.remove('active');
            alert('수업자료가 수정되었습니다.');
        }).catch((error) => {
            console.error('수업자료 수정 실패:', error);
            console.error('오류 코드:', error.code);
            console.error('오류 메시지:', error.message);
            alert('수업자료 수정에 실패했습니다: ' + error.message);
        });
    } else {
        // Create new material
        const newMaterial = {
            title: title,
            content: content,
            author: currentUser.name,
            authorEmail: currentUser.email,
            date: formatDate(new Date()),
            dateISO: new Date().toISOString(),
            views: 0,
            createdAt: firebase.database.ServerValue.TIMESTAMP
        };
        
        console.log('새 수업자료 데이터:', newMaterial);
        
        materialsRef.push(newMaterial).then((ref) => {
            console.log('수업자료 작성 성공, 키:', ref.key);
            console.log('저장된 경로:', ref.toString());
            writeModal.classList.remove('active');
            writeForm.reset();
            alert('수업자료가 등록되었습니다.');
        }).catch((error) => {
            console.error('수업자료 작성 실패:', error);
            console.error('오류 코드:', error.code);
            console.error('오류 메시지:', error.message);
            alert('수업자료 작성에 실패했습니다: ' + error.message);
        });
    }
}

// Event Listeners 설정 함수
function setupEventListeners() {
    // DOM 요소 다시 가져오기
    getDOMElements();
    
    if (writeBtn) {
        writeBtn.addEventListener('click', () => {
            // currentUser 다시 확인
            currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
            
            if (!currentUser || !currentUser.isAdmin) {
                alert('관리자만 게시글을 작성할 수 있습니다.');
                return;
            }
            editingMaterialId = null;
            document.getElementById('materialTitle').value = '';
            document.getElementById('materialContent').value = '';
            writeModal.classList.add('active');
        });
    }

    if (closeWriteModal) {
        closeWriteModal.addEventListener('click', () => {
            writeModal.classList.remove('active');
            editingMaterialId = null;
        });
    }

    if (cancelWrite) {
        cancelWrite.addEventListener('click', () => {
            writeModal.classList.remove('active');
            editingMaterialId = null;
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
            
            const title = document.getElementById('materialTitle').value.trim();
            const content = document.getElementById('materialContent').value.trim();

            if (!title || !content) {
                alert('제목과 내용을 모두 입력해주세요.');
                return;
            }

            saveMaterial(title, content);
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
        editingMaterialId = null;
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
function waitForFirebaseMaterial(callback, maxAttempts = 20, attempt = 0) {
    const db = typeof database !== 'undefined' ? database : (typeof window !== 'undefined' && window.firebaseDatabase);
    const authInstance = typeof auth !== 'undefined' ? auth : (typeof window !== 'undefined' && window.firebaseAuth);
    
    if (db) {
        if (typeof database === 'undefined') database = db;
        if (typeof auth === 'undefined' && authInstance) auth = authInstance;
        materialsRef = database.ref('materials');
        console.log('Firebase 초기화 완료 - materialsRef 설정됨');
        console.log('Database URL:', db.app ? db.app.options.databaseURL : '앱 정보 없음');
        console.log('materialsRef 경로:', materialsRef.toString());
        callback();
    } else if (attempt < maxAttempts) {
        setTimeout(() => {
            waitForFirebaseMaterial(callback, maxAttempts, attempt + 1);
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
    console.log('수업자료 페이지 초기화 - currentUser:', currentUser);
    console.log('writeBtn 요소:', writeBtn);
    
    // Firebase 초기화 대기
    waitForFirebaseMaterial(() => {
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
                loadMaterials();
            });
        } else {
            // Firebase Auth가 없으면 localStorage에서 가져온 정보 사용
            checkAdminAccess();
            loadMaterials();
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
