import '../scss/transaction.scss';
import $ from "jquery"
import { displayMenu } from './menu';
import { TransactionController } from './controllers/transaction_controller';
import { Transaction } from './models/Transaction';

var loggedInUser=JSON.parse(localStorage.getItem("loggedInUser"));


if (localStorage.getItem("darkMode") === "enabled") {
    $("body").attr("data-bs-theme", "dark");
}else{
    $("body").attr("data-bs-theme", "light");
}

if(!loggedInUser){
    window.location.href = "../authentication/login.html";
}

$("#saveTransactionBtn").on("click",function (){

    let t= new Transaction(
      null,
      $("#typeRevenue").prop('checked') ? "revenu" : "dépense",
      parseInt($("#montant").val()),
      $("#categorie").val(),
      $("#date").val(),
      loggedInUser.email,
      null
    );
    TransactionController.addTransaction(t);
});

$(document).ready(function() {
    displayMenu();
    let timeoutID= setTimeout(function(){
        TransactionController.fetchAllTransactions();
        clearTimeout(timeoutID);
    },200);
});

