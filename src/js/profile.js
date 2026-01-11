import { ProfileController } from "./controllers/profile_controller";
import $ from 'jquery'

let loggedInUser= JSON.parse(localStorage.getItem("loggedInUser"));


$(document).ready(function(){
    let timeoutID= setTimeout(function(){
        ProfileController.initPage();
        clearTimeout(timeoutID);
    },200);
});