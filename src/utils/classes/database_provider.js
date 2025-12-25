export class DatabaseProvider {
    static openRequest = indexedDB.open("app_db",4);
    static db;
    static instance= new DatabaseProvider();
    constructor() {

        DatabaseProvider.openRequest.onsuccess = function (){
            DatabaseProvider.instance.db = DatabaseProvider.openRequest.result;
            console.log(DatabaseProvider.instance.db.objectStoreNames);
            DatabaseProvider.instance.db.onversionchange = function (){
                DatabaseProvider.instance.db.close();
                alert("We're going to shutdown the Database due to an old database version");
            }
        }   
        
        DatabaseProvider.openRequest.onupgradeneeded = function (event){
            DatabaseProvider.instance.db = DatabaseProvider.openRequest.result;
            console.log(event.oldVersion);
            switch(event.oldVersion){
                case 0:
                    let userStore= DatabaseProvider.instance.db.createObjectStore("user",{keyPath: "id", autoIncrement: true})
                    userStore.createIndex('email','email',{unique: true});
                    let objectiveStore= DatabaseProvider.instance.db.createObjectStore("objectives",{keyPath: 'id'});

                    break;
                case 3:
                    let userStore1= DatabaseProvider.instance.db.createObjectStore("user",{keyPath: "id", autoIncrement: true})
                    userStore1.createIndex('email','email',{unique: true});
                    let objectiveStore1= DatabaseProvider.instance.db.createObjectStore("objectives",{keyPath: 'id'});

                    break;
                default:
                    alert('the current version isn\'t handled. Version number' + event.oldVersion);
                    break;
            }
        }

        DatabaseProvider.openRequest.onerror = function (){
            
        }

        

    }
}