// repos/loan_repository.js
export class LoanRepository {
    static dbName = "app_db";
    static dbVersion = 8; // Synchronisé avec DatabaseProvider
    static storeName = "loans";

    static async getDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);
            
            request.onupgradeneeded = (event) => {
                console.log("Upgrading database... Old version:", event.oldVersion);
                const db = event.target.result;
                
                // Créer le store s'il n'existe pas
                if (!db.objectStoreNames.contains(this.storeName)) {
                    console.log("Creating loans store...");
                    const loansStore = db.createObjectStore(this.storeName, { 
                        keyPath: "id", 
                        autoIncrement: true 
                    });
                    loansStore.createIndex("user", "auteur", { unique: false });
                    loansStore.createIndex("type", "type", { unique: false });
                    loansStore.createIndex("status", "status", { unique: false });
                    loansStore.createIndex("dueDate", "dueDate", { unique: false });
                    console.log("Loans store created successfully!");
                }
                
                // Créer le store d'historique s'il n'existe pas
                if (!db.objectStoreNames.contains("loan_history")) {
                    console.log("Creating loan_history store...");
                    const historyStore = db.createObjectStore("loan_history", { 
                        keyPath: "id", 
                        autoIncrement: true 
                    });
                    historyStore.createIndex("loanId", "loanId", { unique: false });
                    historyStore.createIndex("user", "auteur", { unique: false });
                    historyStore.createIndex("date", "date", { unique: false });
                    historyStore.createIndex("actionType", "actionType", { unique: false });
                    console.log("Loan history store created successfully!");
                }
            };
            
            request.onsuccess = () => {
                console.log("Database opened successfully!");
                console.log("Available stores:", Array.from(request.result.objectStoreNames));
                resolve(request.result);
            };
            
            request.onerror = (event) => {
                console.error("Error opening database:", event.target.error);
                reject(event.target.error);
            };
        });
    }

    static async getAll() {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readonly");
                const store = transaction.objectStore(this.storeName);
                const request = store.getAll();
                
                request.onsuccess = () => resolve(request.result || []);
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error("Get all error:", error);
            return [];
        }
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
            console.error("Get by user error:", error);
            return [];
        }
    }

    // CORRIGÉ: Conversion de l'ID en nombre
    static async getById(id) {
        try {
            const db = await this.getDB();
            // Convertir l'ID en nombre si c'est une chaîne
            const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
            
            if (isNaN(numericId)) {
                console.error("Invalid ID:", id);
                return null;
            }
            
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readonly");
                const store = transaction.objectStore(this.storeName);
                const request = store.get(numericId);
                
                request.onsuccess = () => {
                    console.log("getById result for ID", numericId, ":", request.result);
                    resolve(request.result);
                };
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error("Get by id error:", error);
            return null;
        }
    }

    // CORRIGÉ: Meilleure gestion des IDs
    static async save(loan) {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readwrite");
                const store = transaction.objectStore(this.storeName);
                
                // Mettre à jour le statut
                loan.updateStatus();
                
                // Préparer les données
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
                
                // CORRIGÉ: Vérifier correctement si c'est un nouveau prêt ou une mise à jour
                const hasValidId = loan.id !== null && loan.id !== undefined && loan.id !== '' && !isNaN(parseInt(loan.id, 10));
                
                if (hasValidId) {
                    // Mise à jour - utiliser l'ID existant comme nombre
                    loanData.id = parseInt(loan.id, 10);
                    console.log("Updating existing loan ID:", loanData.id);
                } else {
                    // Nouveau prêt - ne pas inclure d'ID, IndexedDB le génère
                    console.log("Creating new loan (no valid ID provided)");
                }
                
                const request = store.put(loanData);
                
                request.onsuccess = () => {
                    const generatedId = request.result;
                    console.log("Loan saved with ID:", generatedId);
                    
                    if (!hasValidId) {
                        loan.id = generatedId;
                    }
                    
                    resolve(generatedId);
                };
                
                request.onerror = (event) => {
                    console.error("Error saving loan:", event.target.error);
                    reject(event.target.error);
                };
            });
        } catch (error) {
            console.error("Save error:", error);
            throw error;
        }
    }

    // CORRIGÉ: Conversion de l'ID en nombre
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
                
                request.onsuccess = () => {
                    console.log("Loan deleted with ID:", numericId);
                    resolve();
                };
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error("Delete error:", error);
            throw error;
        }
    }

    static async count() {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readonly");
                const store = transaction.objectStore(this.storeName);
                const request = store.count();
                
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error("Count error:", error);
            return 0;
        }
    }

    static async filterByType(type) {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readonly");
                const store = transaction.objectStore(this.storeName);
                
                if (store.indexNames.contains("type")) {
                    const index = store.index("type");
                    const request = index.getAll(type);
                    request.onsuccess = () => resolve(request.result || []);
                    request.onerror = () => reject(request.error);
                } else {
                    const request = store.getAll();
                    request.onsuccess = () => {
                        const filtered = (request.result || []).filter(item => item.type === type);
                        resolve(filtered);
                    };
                    request.onerror = () => reject(request.error);
                }
            });
        } catch (error) {
            console.error("Filter by type error:", error);
            return [];
        }
    }

    // NOUVEAU: Méthodes pour l'historique
    static async saveHistory(historyEntry) {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                if (!db.objectStoreNames.contains("loan_history")) {
                    console.warn("loan_history store doesn't exist yet");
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
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error("Save history error:", error);
            return null;
        }
    }

    static async getHistory(userEmail) {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                if (!db.objectStoreNames.contains("loan_history")) {
                    console.warn("loan_history store doesn't exist yet");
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
                        // Trier par date décroissante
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
            console.error("Get history error:", error);
            return [];
        }
    }
}
