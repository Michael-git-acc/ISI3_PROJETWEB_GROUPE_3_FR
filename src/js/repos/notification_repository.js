// repos/notification_repository.js
export class NotificationRepository {
    static dbName = "app_db";
    static dbVersion = 10;
    static storeName = "notifications";

    static async getDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                if (!db.objectStoreNames.contains(this.storeName)) {
                    console.log("Creating notifications store...");
                    const notificationsStore = db.createObjectStore(this.storeName, { 
                        keyPath: "id", 
                        autoIncrement: true 
                    });
                    notificationsStore.createIndex("user", "auteur", { unique: false });
                    notificationsStore.createIndex("type", "type", { unique: false });
                    notificationsStore.createIndex("status", "status", { unique: false });
                    notificationsStore.createIndex("createdAt", "createdAt", { unique: false });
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
                    request.onsuccess = () => {
                        const results = request.result || [];
                        results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                        resolve(results);
                    };
                    request.onerror = () => reject(request.error);
                } else {
                    const request = store.getAll();
                    request.onsuccess = () => {
                        const filtered = (request.result || [])
                            .filter(item => item.auteur === email)
                            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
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

    static async getUnreadCount(email) {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readonly");
                const store = transaction.objectStore(this.storeName);
                
                if (store.indexNames.contains("user")) {
                    const index = store.index("user");
                    const request = index.getAll(email);
                    request.onsuccess = () => {
                        const results = request.result || [];
                        const unreadCount = results.filter(n => n.status === 'unread').length;
                        resolve(unreadCount);
                    };
                    request.onerror = () => reject(request.error);
                } else {
                    const request = store.getAll();
                    request.onsuccess = () => {
                        const unreadCount = (request.result || [])
                            .filter(item => item.auteur === email && item.status === 'unread')
                            .length;
                        resolve(unreadCount);
                    };
                    request.onerror = () => reject(request.error);
                }
            });
        } catch (error) {
            console.error("Get unread count error:", error);
            return 0;
        }
    }

    static async save(notification) {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readwrite");
                const store = transaction.objectStore(this.storeName);
                
                let notificationData = {
                    type: notification.type,
                    title: notification.title,
                    message: notification.message,
                    status: notification.status,
                    loanId: notification.loanId,
                    loanTitle: notification.loanTitle,
                    dueDate: notification.dueDate,
                    amount: parseFloat(notification.amount) || 0,
                    createdAt: notification.createdAt || new Date().toISOString(),
                    auteur: notification.auteur || 'user@example.com'
                };
                
                const hasValidId = notification.id !== null && notification.id !== undefined && 
                                 notification.id !== '' && !isNaN(parseInt(notification.id, 10));
                
                if (hasValidId) {
                    notificationData.id = parseInt(notification.id, 10);
                }
                
                const request = store.put(notificationData);
                
                request.onsuccess = () => {
                    const generatedId = request.result;
                    
                    if (!hasValidId) {
                        notification.id = generatedId;
                    }
                    
                    resolve(generatedId);
                };
                
                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        } catch (error) {
            console.error("Save error:", error);
            throw error;
        }
    }

    static async markAsRead(id) {
        try {
            const db = await this.getDB();
            const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
            
            if (isNaN(numericId)) {
                throw new Error("Invalid ID: " + id);
            }
            
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readwrite");
                const store = transaction.objectStore(this.storeName);
                const request = store.get(numericId);
                
                request.onsuccess = () => {
                    const notification = request.result;
                    if (notification) {
                        notification.status = 'read';
                        notification.updatedAt = new Date().toISOString();
                        
                        const updateRequest = store.put(notification);
                        updateRequest.onsuccess = () => resolve();
                        updateRequest.onerror = () => reject(updateRequest.error);
                    } else {
                        resolve();
                    }
                };
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error("Mark as read error:", error);
            throw error;
        }
    }

    static async markAllAsRead(email) {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readwrite");
                const store = transaction.objectStore(this.storeName);
                
                if (store.indexNames.contains("user")) {
                    const index = store.index("user");
                    const request = index.getAll(email);
                    
                    request.onsuccess = () => {
                        const notifications = request.result || [];
                        notifications.forEach(notification => {
                            if (notification.status === 'unread') {
                                notification.status = 'read';
                                notification.updatedAt = new Date().toISOString();
                                store.put(notification);
                            }
                        });
                        resolve();
                    };
                    request.onerror = () => reject(request.error);
                } else {
                    const request = store.getAll();
                    request.onsuccess = () => {
                        const notifications = (request.result || [])
                            .filter(item => item.auteur === email && item.status === 'unread');
                        
                        notifications.forEach(notification => {
                            notification.status = 'read';
                            notification.updatedAt = new Date().toISOString();
                            store.put(notification);
                        });
                        resolve();
                    };
                    request.onerror = () => reject(request.error);
                }
            });
        } catch (error) {
            console.error("Mark all as read error:", error);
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
            console.error("Delete error:", error);
            throw error;
        }
    }

    static async clearAll(email) {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readwrite");
                const store = transaction.objectStore(this.storeName);
                
                if (store.indexNames.contains("user")) {
                    const index = store.index("user");
                    const request = index.getAll(email);
                    
                    request.onsuccess = () => {
                        const notifications = request.result || [];
                        notifications.forEach(notification => {
                            store.delete(notification.id);
                        });
                        resolve();
                    };
                    request.onerror = () => reject(request.error);
                } else {
                    const request = store.getAll();
                    request.onsuccess = () => {
                        const notifications = (request.result || [])
                            .filter(item => item.auteur === email);
                        
                        notifications.forEach(notification => {
                            store.delete(notification.id);
                        });
                        resolve();
                    };
                    request.onerror = () => reject(request.error);
                }
            });
        } catch (error) {
            console.error("Clear all error:", error);
            throw error;
        }
    }

    static async getRecent(email, limit = 10) {
        try {
            const db = await this.getDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(this.storeName, "readonly");
                const store = transaction.objectStore(this.storeName);
                
                if (store.indexNames.contains("user")) {
                    const index = store.index("user");
                    const request = index.getAll(email);
                    request.onsuccess = () => {
                        const results = request.result || [];
                        results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                        resolve(results.slice(0, limit));
                    };
                    request.onerror = () => reject(request.error);
                } else {
                    const request = store.getAll();
                    request.onsuccess = () => {
                        const results = (request.result || [])
                            .filter(item => item.auteur === email)
                            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                            .slice(0, limit);
                        resolve(results);
                    };
                    request.onerror = () => reject(request.error);
                }
            });
        } catch (error) {
            console.error("Get recent error:", error);
            return [];
        }
    }
}
