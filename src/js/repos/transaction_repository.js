import { DatabaseProvider } from "../../utils/classes/database_provider";

export class TransactionRepo{
    constructor(){

    }

    static addRevenue(revenu, user){
        let transaction= DatabaseProvider.instance.db.transaction(["user","transaction"],"readwrite");
        let transactionStore= transaction.objectStore("transaction");
        let userStore= transaction.objectStore("user");
        let userIndex= userStore.index("email")
        user.balance += revenu.montant; 
        transactionStore.put(revenu.toObject());
        
        userIndex.put(user.toObject());
    
    }


}