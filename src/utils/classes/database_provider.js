// database_provider.js
export class DatabaseProvider {
    static openRequest = indexedDB.open("app_db", 10);
    static db;
    static instance = new DatabaseProvider();
    
    constructor() {
        DatabaseProvider.openRequest.onsuccess = function() {
            console.log("Opening database succeeded");
            DatabaseProvider.instance.db = DatabaseProvider.openRequest.result;
            console.log("Available stores:", Array.from(DatabaseProvider.instance.db.objectStoreNames));
            
            DatabaseProvider.instance.db.onversionchange = function() {
                DatabaseProvider.instance.db.close();
                alert("We're going to shutdown the Database due to an old database version");
            }
        }

        DatabaseProvider.openRequest.onupgradeneeded = function(event) {
            DatabaseProvider.instance.db = DatabaseProvider.openRequest.result;
            console.log("Upgrading database from version:", event.oldVersion);
            
            switch(event.oldVersion) {
                case 0:
                    let userStore = DatabaseProvider.instance.db.createObjectStore("user", {keyPath: "id", autoIncrement: true});
                    userStore.createIndex('email', 'email', {unique: true});
                    let objectiveStore = DatabaseProvider.instance.db.createObjectStore("objective", {keyPath: 'id'});
                    break;
                case 3:
                    let userStore1 = DatabaseProvider.instance.db.createObjectStore("user", {keyPath: "id", autoIncrement: true});
                    userStore1.createIndex('email', 'email', {unique: true});
                    let objectiveStore1 = DatabaseProvider.instance.db.createObjectStore("objective", {keyPath: 'id'});
                    break;
                case 4:
                    let objectiveStore4 = DatabaseProvider.instance.db.createObjectStore("objective", {keyPath: 'id'});
                    DatabaseProvider.instance.db.deleteObjectStore("objectives");
                    let index4 = objectiveStore4.createIndex("user", 'auteur', {unique: false});
                    break;
                case 5:
                    let objectiveStore5 = DatabaseProvider.instance.db.createObjectStore("saving", {keyPath: 'id'});
                    let index5 = objectiveStore5.createIndex("user", 'auteur', {unique: false});
                    objectiveStore5.createIndex("date", "date", {unique: false});
                    break;
                case 6:
                    let objectiveStore6 = DatabaseProvider.instance.db.createObjectStore("transaction", {keyPath: 'id'});
                    let index6 = objectiveStore6.createIndex("user", 'auteur', {unique: false});
                    objectiveStore6.createIndex("date", "date", {unique: false});
                    break;
                case 7:
                    let loansStore = DatabaseProvider.instance.db.createObjectStore("loans", {keyPath: "id", autoIncrement: true});
                    loansStore.createIndex("user", "auteur", {unique: false});
                    loansStore.createIndex("type", "type", {unique: false});
                    loansStore.createIndex("status", "status", {unique: false});
                    loansStore.createIndex("dueDate", "dueDate", {unique: false});
                    break;
                case 8:
                    // Créer le store d'historique
                    let historyStore = DatabaseProvider.instance.db.createObjectStore("loan_history", {keyPath: "id", autoIncrement: true});
                    historyStore.createIndex("loanId", "loanId", {unique: false});
                    historyStore.createIndex("user", "auteur", {unique: false});
                    historyStore.createIndex("date", "date", {unique: false});
                    historyStore.createIndex("actionType", "actionType", {unique: false});
                    console.log("Loan history store created successfully");
                    break;
                    case 9:
                    // Créer le store de notifications s'il n'existe pas
                    if (!DatabaseProvider.instance.db.objectStoreNames.contains("notifications")) {
                        console.log("Creating notifications store...");
                        let notificationsStore = DatabaseProvider.instance.db.createObjectStore("notifications", { 
                            keyPath: "id", 
                            autoIncrement: true 
                        });
                        notificationsStore.createIndex("user", "auteur", { unique: false });
                        notificationsStore.createIndex("type", "type", { unique: false });
                        notificationsStore.createIndex("status", "status", { unique: false });
                        notificationsStore.createIndex("createdAt", "createdAt", { unique: false });
                        console.log("Notifications store created successfully");
                    }
                    break;
                default:
                    console.warn('Current version update not handled. Version number: ' + event.oldVersion);
                    break;
            }
        }

        DatabaseProvider.openRequest.onerror = function() {
            console.error("Opening database failed");
        }
    }

    static getInstance() {
        return DatabaseProvider.instance;
    }
}