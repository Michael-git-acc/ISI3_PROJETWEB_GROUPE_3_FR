import '../scss/transaction.scss';
import $ from "jquery"
import { displayMenu } from './menu';

$(document).ready(function() {
    displayMenu();
    let timeoutID= setTimeout(function(){
        TransactionController.fetchAllTransactions();
        clearTimeout(timeoutID);
    },200);
});

