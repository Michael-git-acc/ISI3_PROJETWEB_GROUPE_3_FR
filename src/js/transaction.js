import '../scss/transaction.scss';
import $ from "jquery"
import { displayMenu } from './menu';

var loggedInUser=JSON.parse(localStorage.getItem("loggedInUser"));

if(!loggedInUser){
    window.location.href = "../authentication/login.html";
}

$(document).ready(function() {
    displayMenu();
    let timeoutID= setTimeout(function(){
        TransactionController.fetchAllTransactions();
        clearTimeout(timeoutID);
    },200);
});

