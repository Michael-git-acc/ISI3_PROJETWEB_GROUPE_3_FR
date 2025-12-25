import { DatabaseProvider } from '../../utils/classes/database_provider';
import { User } from '../models/User';

export class UserRepo {
    tableName = "user";
    constructor() {
        
    }

    static authUser(email){
        let transaction = DatabaseProvider.instance.db.transaction("user","readonly");
        let users= transaction.objectStore("user");
        let index = users.index("email");
        let req= users.getAll();
        req.onsuccess=function(){
            console.log(req.result);
        }
        return index.get(email);
        
    }

    static addUser(user){
        let transaction = DatabaseProvider.instance.db.transaction("user","readwrite");

        let users= transaction.objectStore("user");
        let req= users.put(user.toObject());
        console.log(user.toObject());
        req.onsuccess= function(){
            console.log("User created succesfully");
            console.log(req);
        }

        req.onerror= function(event){
            console.log("User creation failed");
            event.stopPropagation();
            console.log(false);
        }
    }
}