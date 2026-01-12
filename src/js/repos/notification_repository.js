import { DatabaseProvider } from "../../utils/classes/database_provider";

export class NotificationRepo{
    constructor(){

    }

    getAllUserNotifications(email){
        let transaction = DatabaseProvider.instance.db.transaction(["notification"], "readonly");
        let objectStore = transaction.objectStore("notification");
        let index = objectStore.index("user");

        return index.getAll(email);
    }

    static addNotfication(notification){
        let objective = DatabaseProvider.instance.db.transaction(["objective"], "readwrite");
        let objectStore = objective.objectStore("objective");

        objectStore.put(notification.toObject());
    }
}