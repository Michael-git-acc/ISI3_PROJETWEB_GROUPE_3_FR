import "../scss/loans_debts.scss"
import $ from "jquery"
import { displayMenu } from "./menu";


var loggedInUser=JSON.parse(localStorage.getItem("loggedInUser"));


if (localStorage.getItem("darkMode") === "enabled") {
    $("body").attr("data-bs-theme", "dark");
}else{
    $("body").attr("data-bs-theme", "light");
}


if(!loggedInUser){
    window.location.href = "../authentication/login.html";
}

$(document).ready(function (){
    displayMenu();    
});