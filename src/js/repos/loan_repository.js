 // repos/loan_repository.js
export class LoanRepository {
    static dbName = "app_db";
    static dbVersion = 10;
    static storeName = "loans";

    static async getDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                if (!db.objectStoreNames.contains(this.storeName)) {
                    const loansStore = db.createObjectStore(this.storeName, { 
                        keyPath: "id", 
                        autoIncrement: true 
                    });
                    loansStore.createIndex("user", "auteur", { unique: false });
                    loansStore.createIndex("type", "type", { unique: false });
                    loansStore.createIndex("status", "status", { unique: false });
                    loansStore.createIndex("dueDate", "dueDate", { unique: false });
                }
                
                if (!db.objectStoreNames.contains("loan_history")) {
                    const historyStore = db.createObjectStore("loan_history", { 
                        keyPath: "id", 
                        autoIncrement: true 
                    });
                    historyStore.createIndex("loanId", "loanId", { unique: false });
                    historyStore.createIndex("user", "auteur", { unique: false });
                    historyStore.createIndex("date", "date", { unique: false });
                    historyStore.createIndex("actionType", "actionType", { unique: false });
                }
            };
            
            request.onsuccess = () => {
                resolve(request.result);
            };
            
            request.onerror = (event) => {
                reject(event.target.error);
            };
        });
    }

    static async getByUser(email) {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readonly");
                const store = transaction.objectStore(this.storeName);
                
                if (store.indexNames.contains("user")) {
                    const index = store.index("user");
                    const request = index.getAll(email);
                    request.onsuccess = () => resolve(request.result || []);
                    request.onerror = () => reject(request.error);
                } else {
                    const request = store.getAll();
                    request.onsuccess = () => {
                        const filtered = (request.result || []).filter(item => item.auteur === email);
                        resolve(filtered);
                    };
                    request.onerror = () => reject(request.error);
                }
            });
        } catch (error) {
            return [];
        }
    }

    static async getById(id) {
        try {
            const db = await this.getDB();
            const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
            
            if (isNaN(numericId)) {
                return null;
            }
            
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readonly");
                const store = transaction.objectStore(this.storeName);
                const request = store.get(numericId);
                
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            return null;
        }
    }

    static async save(loan) {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readwrite");
                const store = transaction.objectStore(this.storeName);
                
                loan.updateStatus();
                
                let loanData = {
                    type: loan.type,
                    title: loan.title,
                    description: loan.description,
                    totalAmount: parseFloat(loan.totalAmount) || 0,
                    amountPaid: parseFloat(loan.amountPaid) || 0,
                    status: loan.status,
                    creditor: loan.creditor,
                    dueDate: loan.dueDate,
                    interestRate: parseFloat(loan.interestRate) || 0,
                    createdAt: loan.createdAt || new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    auteur: loan.auteur || 'user@example.com'
                };
                
                const hasValidId = loan.id !== null && loan.id !== undefined && loan.id !== '' && !isNaN(parseInt(loan.id, 10));
                
                if (hasValidId) {
                    loanData.id = parseInt(loan.id, 10);
                }
                
                const request = store.put(loanData);
                
                request.onsuccess = () => {
                    const generatedId = request.result;
                    
                    if (!hasValidId) {
                        loan.id = generatedId;
                    }
                    
                    resolve(generatedId);
                };
                
                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        } catch (error) {
            throw error;
        }
    }

    static async delete(id) {
        try {
            const db = await this.getDB();
            const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
            
            if (isNaN(numericId)) {
                throw new Error("Invalid ID for deletion: " + id);
            }
            
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readwrite");
                const store = transaction.objectStore(this.storeName);
                const request = store.delete(numericId);
                
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            throw error;
        }
    }

    static async saveHistory(historyEntry) {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                if (!db.objectStoreNames.contains("loan_history")) {
                    resolve(null);
                    return;
                }
                
                const transaction = db.transaction("loan_history", "readwrite");
                const store = transaction.objectStore("loan_history");
                
                const entry = {
                    ...historyEntry,
                    date: new Date().toISOString()
                };
                
                const request = store.add(entry);
                
                request.onsuccess = () => resolve(request.result);
                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        } catch (error) {
            return null;
        }
    }

    static async getHistory(userEmail) {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                if (!db.objectStoreNames.contains("loan_history")) {
                    resolve([]);
                    return;
                }
                
                const transaction = db.transaction("loan_history", "readonly");
                const store = transaction.objectStore("loan_history");
                
                if (store.indexNames.contains("user")) {
                    const index = store.index("user");
                    const request = index.getAll(userEmail);
                    request.onsuccess = () => {
                        const results = request.result || [];
                        results.sort((a, b) => new Date(b.date) - new Date(a.date));
                        resolve(results);
                    };
                    request.onerror = () => reject(request.error);
                } else {
                    const request = store.getAll();
                    request.onsuccess = () => {
                        const results = (request.result || [])
                            .filter(item => item.auteur === userEmail)
                            .sort((a, b) => new Date(b.date) - new Date(a.date));
                        resolve(results);
                    };
                    request.onerror = () => reject(request.error);
                }
            });
        } catch (error) {
            return [];
        }
    }
}
