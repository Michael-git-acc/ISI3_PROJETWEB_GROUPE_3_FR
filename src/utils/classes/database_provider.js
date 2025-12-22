class DatabaseProvider {
    static openRequest = indexedDB.open("app_db",1);
    static db = this.openRequest.result;
    constructor() {
        DatabaseProvider.openRequest.onsuccess = function (){
            DatabaseProvider.db = DatabaseProvider.openRequest.result;
        }   
        
        DatabaseProvider.openRequest.onupgradeneeded = function (event){
            switch(event.oldVersion){
                case 0:
                    let userStore= DatabaseProvider.db.createObjectStore("users",{keyPath: "id", autoIncrement: true})
                    userStore.createIndex('email','email',{unique: true});
                    let objectiveStore= DatabaseProvider.db.createObjectStore("objectives",{keyPath: 'id'});
                     
                    break;
                default:
                    alert('the current version isn\'t handled. Version number' + event.oldVersion);
                    break;
            }
        }

        DatabaseProvider.openRequest.onerror = function (){
            
        }

        DatabaseProvider.db.onversionchange = function (){
            DatabaseProvider.db.close();
            alert("We're going to shutdown the Database due to an old database version");
        }

    }
}