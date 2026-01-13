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
        userStore.put(user);
        localStorage.setItem("loggedInUser", JSON.stringify(user));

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
        localStorage.setItem("loggedInUser", JSON.stringify(user));

        transactionStore.put(depense.toObject());
        userStore.put(user);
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
        
        localStorage.setItem("loggedInUser", JSON.stringify(user));
        transactionStore.delete(transactionObj.id);
        userStore.put(user);
    }

    static getTransactionByUser(email,callback){
        let transaction = DatabaseProvider.instance.db.transaction("transaction", "readonly");
        let transactionStore = transaction.objectStore("transaction");
        let userIndex = transactionStore.index("user");

        let request = userIndex.getAll(email);

        request.onsuccess = () => {
             callback(request.result);
        };

        request.onerror = (event) => {
            console.error("Erreur lors de la récupération des transactions :", event);
        };
    }
}