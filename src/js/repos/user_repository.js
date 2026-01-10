import { Exception } from 'sass';
import { DatabaseProvider } from '../../utils/classes/database_provider';
import { User } from '../models/User';

export class UserRepo {
    tableName = "user";
    constructor() {
        
    }

    static countUser(){
        let transaction= DatabaseProvider.instance.db.transaction("user","readonly");
        let userStore= transaction.objectStore("user");
        
        return userStore.count();
    }

    static authUser(email){
        let transaction = DatabaseProvider.instance.db.transaction("user","readonly");
        let users= transaction.objectStore("user");
        let index = users.index("email");
        
        return index.get(email);
    }

    static addUser(user){
        let req1=  UserRepo.countUser();
        req1.onsuccess = function(){
            user.id = req1.result+1;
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

    static getUserByMail(email){
        let transaction = DatabaseProvider.instance.db.transaction("user","readonly");
        let users= transaction.objectStore("user");
        let index = users.index("email");
        
        return index.get(email);
    }
}