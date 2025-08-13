// /logic/stateManager.js (Персонифицированные страницы по студентам)

const appState = {
    selectedBlockId: null,
    selectedStudentIds: [],
    activeStudentIndex: 0,
    isPreloaded: false,
    // Карта: studentId -> массив блоков на странице
    studentPages: {}
};

const listeners = new Set();
let renderScheduled = false; // <-- Добавляем флаг

function notify() {
    // --- НАЧАЛО ИЗМЕНЕНИЙ (ШАГ 2) ---
    if (!renderScheduled) {
        renderScheduled = true;
        requestAnimationFrame(() => {
            listeners.forEach(listener => listener());
            renderScheduled = false; // Сбрасываем флаг после выполнения
        });
    }
    // --- КОНЕЦ ИЗМЕНЕНИЙ (ШАГ 2) ---
}

export const state = {
    subscribe(callback) {
        listeners.add(callback);
        return () => listeners.delete(callback);
    },

    getState() {
        return { ...appState };
    },
    getPageBlocks() {
        const activeId = this.getActiveStudentId();
        if (activeId == null) return [];
        return [...(appState.studentPages[activeId] || [])];
    },
    getBlocksForCurrentStudent() {
        return this.getPageBlocks();
    },
    getActiveStudentId() {
        if (appState.selectedStudentIds.length === 0) return null;
        return appState.selectedStudentIds[appState.activeStudentIndex];
    },

    addBlock(newBlock) {
        const activeId = this.getActiveStudentId();
        if (activeId == null) return;
        if (!Array.isArray(appState.studentPages[activeId])) appState.studentPages[activeId] = [];
        appState.studentPages[activeId].push(newBlock);
        notify();
    },
    
    deleteBlock(blockId) {
        const activeId = this.getActiveStudentId();
        if (activeId == null) return;
        const blocks = appState.studentPages[activeId] || [];
        appState.studentPages[activeId] = blocks.filter(b => b.id !== blockId);
        if (appState.selectedBlockId === blockId) {
            appState.selectedBlockId = null;
        }
        notify();
    },

    updateBlock(blockId, updates) {
        const activeId = this.getActiveStudentId();
        if (activeId == null) return;
        const blocks = appState.studentPages[activeId] || [];
        const blockIndex = blocks.findIndex(b => b.id === blockId);
        if (blockIndex !== -1) {
            const blockToUpdate = blocks[blockIndex];
            
            if (updates.position) blockToUpdate.position = updates.position;
            if (updates.size) blockToUpdate.size = updates.size;
            if ('widthClass' in updates) blockToUpdate.widthClass = updates.widthClass;

            if (updates.data) {
                blockToUpdate.data = { ...blockToUpdate.data, ...updates.data };
            }
            if (updates.type) {
                blockToUpdate.type = updates.type;
            }
            if (updates.version != null) {
                blockToUpdate.version = updates.version;
            } else {
                blockToUpdate.version = (blockToUpdate.version || 0) + 1;
            }
        }
        notify();
    },
    
    setSelectedBlockId(blockId) {
        appState.selectedBlockId = blockId;
        notify();
    },

    setSelectedStudentIds(ids) {
        appState.selectedStudentIds = ids;
        appState.activeStudentIndex = 0;
        // Инициализируем пустые страницы для новых студентов
        ids.forEach(id => {
            if (!Array.isArray(appState.studentPages[id])) appState.studentPages[id] = [];
        });
        notify();
    },

    /**
     * Полностью заменяет блоки для ВСЕХ выбранных студентов на новые.
     * @param {Array<object>} templateBlocks - Массив объектов блоков из шаблона.
     */
    applyTemplateToSelectedStudents(templateBlocks) {
        const { selectedStudentIds } = appState;

        selectedStudentIds.forEach(id => {
            // Глубокое копирование и присвоение новых ID для каждого студента,
            // чтобы страницы были независимыми.
            const studentSpecificBlocks = JSON.parse(JSON.stringify(templateBlocks)).map(block => {
                block.id = `block_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
                // Добавляем метку, что блок из шаблона
                if (!block.data) block.data = {};
                block.data.__fromTemplate = true;
                return block;
            });
            appState.studentPages[id] = studentSpecificBlocks;
        });

        // Сбрасываем выделение, так как старого блока больше нет
        appState.selectedBlockId = null;
        notify();
    },

    setActiveStudentIndex(index) {
        if (index >= 0 && index < appState.selectedStudentIds.length) {
            appState.activeStudentIndex = index;
            // Сбрасываем выделение блока при переключении студента
            appState.selectedBlockId = null;
            notify();
        }
    },
    
    // Полная замена карты страниц студентов (используется при загрузке проекта)
    setStudentPages(pages) {
        appState.studentPages = pages || {};
        notify();
    }
};