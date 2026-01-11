import $ from 'jquery'

let loggedInUser= JSON.parse(localStorage.getItem("loggedInUser"));

export class ProfileController{
    constructor(){

    }

    static initPage(){
        $("#userName").html(`${loggedInUser.name} ${loggedInUser.firstname}`);
    }
}