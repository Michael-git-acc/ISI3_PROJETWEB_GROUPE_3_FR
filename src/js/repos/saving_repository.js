import { DatabaseProvider } from '../../utils/classes/database_provider';
import { Objective } from '../models/Objective';

export class SavingRepo {
    constructor(parameters) {
        
    }

    static countSavings(){
        
        let transaction= DatabaseProvider.instance.db.transaction("saving","readonly")
        let savingStore= transaction.objectStore("saving");
        
        return savingStore.count();
    }

    static addSaving(saving,objective){
        // // let transaction= DatabaseProvider.instance.db.transaction("objective","readonly");
        // // let objectStore= transaction.objectStore("objective");

        // // req = objectStore.get(saving.objective);
        // // req.onsuccess=function(){
        //     let objective= new Objective();
        //     objective.fromObject(req.result);
        
            let transaction= DatabaseProvider.instance.db.transaction(["saving","objective","user"],"readwrite")
            let objectiveStore= transaction.objectStore("objective");
            let savingStore= transaction.objectStore("saving");
            let userStore= transaction.objectStore("user");
            let userIndex= userStore.index("email"); 
            var loggedInUser=JSON.parse(localStorage.getItem("loggedInUser"));
            loggedInUser.balance -= saving.montant;
            userIndex.put(loggedInUser);
            localStorage.setItem("loggedInUser", JSON.stringify(loggedInUser));
            objective.montantAtteint += saving.montant;
            objectiveStore.put(objective.toObject());
            return savingStore.add(saving.toObject());
        }
        
    // }
}