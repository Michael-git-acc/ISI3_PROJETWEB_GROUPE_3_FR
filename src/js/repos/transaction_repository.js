import { DatabaseProvider } from "../../utils/classes/database_provider";

export class TransactionRepo{
    constructor(){

    }

    static addRevenue(revenu, user, callback){
        let transaction= DatabaseProvider.instance.db.transaction(["user","transaction"],"readwrite");
        let transactionStore= transaction.objectStore("transaction");
        let userStore= transaction.objectStore("user");
        let userIndex= userStore.index("email");

        user.balance += revenu.montant; 

        transactionStore.put(revenu.toObject());
        userIndex.put(user.toObject());
<<<<<<< HEAD
    
    }


=======

        transaction.oncomplete= function(){
            callback();
        }
    }

    static addExpense(depense, user){
        let transaction = DatabaseProvider.instance.db.transaction(["user", "transaction"], "readwrite");
        let transactionStore = transaction.objectStore("transaction");
        let userStore = transaction.objectStore("user");
        let userIndex = userStore.index("email");

        user.balance -= depense.montant;

        transactionStore.put(depense.toObject());
        userIndex.put(user.toObject());
    }

    static deleteTransaction(transactionObj, user){

        let transaction = DatabaseProvider.instance.db.transaction(["user", "transaction"], "readwrite");
        let transactionStore = transaction.objectStore("transaction");
        let userStore = transaction.objectStore("user");
        let userIndex = userStore.index("email");

        if (transactionObj.type === "revenu") {
            user.balance -= transactionObj.montant;
        } 
        else if (transactionObj.type === "depense") {
            user.balance += transactionObj.montant;
        }

        transactionStore.delete(transactionObj.id);
        userIndex.put(user.toObject());
    }

    static getTransactionByUser(email){
        let transaction = DatabaseProvider.instance.db.transaction("transaction", "readonly");
        let transactionStore = transaction.objectStore("transaction");
        let userIndex = transactionStore.index("user");

        let request = userIndex.getAll(email);

        // request.onsuccess = () => {
        //      callback(request.result);
        // };

        // request.onerror = (event) => {
        //     console.error("Erreur lors de la récupération des transactions :", event);
        // };
    }
>>>>>>> ce734ce676382e9804a97f5b22f389ea2ecbb407
}