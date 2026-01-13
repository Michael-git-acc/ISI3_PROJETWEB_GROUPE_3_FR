import '../scss/savings.scss'

import { displayMenu } from '../js/menu';
import { ObjectiveRepo } from './repos/objective_repository';
import $ from 'jquery'
import { Objective } from './models/Objective';
import { SavingRepo } from './repos/saving_repository';
import { Saving } from './models/Savings';
import { SavingController } from './controllers/saving_controller';

var loggedInUser=JSON.parse(localStorage.getItem("loggedInUser"));

if (localStorage.getItem("darkMode") === "enabled") {
    $("body").attr("data-bs-theme", "dark");
}else{
    $("body").attr("data-bs-theme", "light");
}

if(!loggedInUser){
    window.location.href = "../authentication/login.html";
}


$("#cancel_saving_goal").on("click",function(){
    $("#close_goal").click();
});

$("#cancel_saving_funds").on("click",function(){
    $("#close_funds").click();
});

$("#submit_new_goal_form").on("click",function(){
    SavingController.saveNewGoal(null);
});
$("#new_goal").on("click",function(){
    $("#amount").off("keyup");
    $("#submit_new_goal_form").off("click");
    $("#submit_new_goal_form").html("Add new Goal");
    $("#submit_new_goal_form").on("click",function(){
        SavingController.saveNewGoal(null);
    });
})
$(document).ready(function (){
    displayMenu();
    SavingController.fillMotifSelect();
    let timeoutID= setTimeout(function(){
        SavingController.fetchAllObjectives();
        clearTimeout(timeoutID);
    },200);

});