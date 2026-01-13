import "../scss/loans_debts.scss"
import $ from "jquery"
import { displayMenu } from "./menu";


var loggedInUser=JSON.parse(localStorage.getItem("loggedInUser"));

if(!loggedInUser){
    window.location.href = "../authentication/login.html";
}

$(document).ready(function (){
    displayMenu();    
});