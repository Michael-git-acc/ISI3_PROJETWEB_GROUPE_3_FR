export class DatabaseProvider {
    static openRequest = indexedDB.open("app_db",8);
    static a= indexedDB.deleteDatabase("app_db");
    static db;
    static instance= new DatabaseProvider();
    constructor() {

        DatabaseProvider.openRequest.onsuccess = function (){
            console.log("opening database succceded");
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
                    let objectiveStore= DatabaseProvider.instance.db.createObjectStore("objective",{keyPath: 'id'});

                    break;
                case 3:
                    let userStore1= DatabaseProvider.instance.db.createObjectStore("user",{keyPath: "id", autoIncrement: true})
                    userStore1.createIndex('email','email',{unique: true});
                    let objectiveStore1= DatabaseProvider.instance.db.createObjectStore("objective",{keyPath: 'id'});

                    break;
                case 4:
                    let objectiveStore4= DatabaseProvider.instance.db.createObjectStore("objective",{keyPath: 'id'});
                    DatabaseProvider.instance.db.deleteObjectStore("objectives");
                    let index4 = objectiveStore4.createIndex("user",'auteur',{unique:false});
                    break;
                case 5:
                    let objectiveStore5= DatabaseProvider.instance.db.createObjectStore("saving",{keyPath: 'id'});
                    let index5 = objectiveStore5.createIndex("user",'auteur',{unique:false});
                    objectiveStore5.createIndex("date","date",{unique:false});
                    break;
                case 6:
                    let objectiveStore6= DatabaseProvider.instance.db.createObjectStore("transaction",{keyPath: 'id'});
                    let index6 = objectiveStore6.createIndex("user",'auteur',{unique:false});
                    objectiveStore6.createIndex("date","date",{unique:false});
                    break;

                default:
                    alert('the current version isn\'t handled. Version number' + event.oldVersion);
                    break;
            }
        }

        DatabaseProvider.openRequest.onerror = function (){
            console.log("opening database failed");

        }

        

    }
}