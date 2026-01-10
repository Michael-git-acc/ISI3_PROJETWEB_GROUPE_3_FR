import { DatabaseProvider } from '../../utils/classes/database_provider';
import { Objective } from '../models/Objective';

export class ObjectiveRepo{
    constructor(){

    }

    static getAllUserObjectives(email){
        let transaction= DatabaseProvider.instance.db.transaction("objective","readonly");
        let objectStore= transaction.objectStore("objective");
        let index= objectStore.index("user");

        return index.getAll(email);
    }

    static countAllObjectives(){
        let transaction= DatabaseProvider.instance.db.transaction("objective","readwrite")
        let objectStore = transaction.objectStore("objective");

        return objectStore.count();
    }

    static addObjective(objective){
        let transaction= DatabaseProvider.instance.db.transaction("objective","readwrite")
        let objectStore = transaction.objectStore("objective");

        return objectStore.put(objective.toObject());
    }

    static clearDB(){
        let transaction= DatabaseProvider.instance.db.transaction("objective","readwrite")
        let objectStore = transaction.objectStore("objective");

        return objectStore.clear();
    }

    static deleteObjective(id){
        let transaction= DatabaseProvider.instance.db.transaction("objective", "readwrite");
        let objectStore= transaction.objectStore("objective");

        objectStore.delete(id);
    }
}