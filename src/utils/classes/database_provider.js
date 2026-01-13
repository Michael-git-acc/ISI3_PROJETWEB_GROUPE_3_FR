export class DatabaseProvider {
    static openRequest = indexedDB.open("app_db", 1); // Version incrémentée
    static db;
    static instance = new DatabaseProvider();
    
    constructor() {
        DatabaseProvider.openRequest.onsuccess = function() {
            console.log("opening database succeeded");
            DatabaseProvider.instance.db = DatabaseProvider.openRequest.result;
            console.log(DatabaseProvider.instance.db.objectStoreNames);
            DatabaseProvider.instance.db.onversionchange = function() {
                DatabaseProvider.instance.db.close();
                alert("We're going to shutdown the Database due to an old database version");
            }
        }

        DatabaseProvider.openRequest.onupgradeneeded = function(event) {
            DatabaseProvider.instance.db = DatabaseProvider.openRequest.result;
            console.log(event.oldVersion);
            // switch(event.oldVersion) {
        //     case 0:
            let userStore = DatabaseProvider.instance.db.createObjectStore("user", {keyPath: "id", autoIncrement: true});
            userStore.createIndex('email', 'email', {unique: true});
            let objectiveStore = DatabaseProvider.instance.db.createObjectStore("objective", {keyPath: 'id'});
            let index0_4 = objectiveStore.createIndex("user", 'auteur', {unique: false});
            let objectiveStore0_5 = DatabaseProvider.instance.db.createObjectStore("saving", {keyPath: 'id'});
            let index0_5 = objectiveStore0_5.createIndex("user", 'auteur', {unique: false});
            objectiveStore0_5.createIndex("date", "date", {unique: false});
            let objectiveStore6 = DatabaseProvider.instance.db.createObjectStore("transaction", {keyPath: 'id'});
            let index6 = objectiveStore6.createIndex("user", 'auteur', {unique: false});
            objectiveStore6.createIndex("date", "date", {unique: false});
            let loansStore = DatabaseProvider.instance.db.createObjectStore("loans", {keyPath: "id", autoIncrement: true});
            loansStore.createIndex("user", "auteur", {unique: false});
            loansStore.createIndex("type", "type", {unique: false});
            loansStore.createIndex("status", "status", {unique: false});
            loansStore.createIndex("dueDate", "dueDate", {unique: false});
            let objectiveStore7= DatabaseProvider.instance.db.createObjectStore("notification",{keyPath: 'id'});
            let index7 = objectiveStore7.createIndex("user",'destinataire',{unique:false});
            objectiveStore7.createIndex("date","date",{unique:false});
            let historyStore = DatabaseProvider.instance.db.createObjectStore("loan_history", {keyPath: "id", autoIncrement: true});
            historyStore.createIndex("loanId", "loanId", {unique: false});
            historyStore.createIndex("user", "auteur", {unique: false});
            historyStore.createIndex("date", "date", {unique: false});
            historyStore.createIndex("actionType", "actionType", {unique: false});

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

            

            alert("Database updated");


        }

        DatabaseProvider.openRequest.onerror = function(err) {
            console.log(`opening database failed ${err}`);
        }
    }
}
