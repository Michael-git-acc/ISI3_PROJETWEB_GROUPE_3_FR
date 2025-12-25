import { UserRepo } from '../js/repos/user_repository'
import { User } from '../js/models/User';
import '../scss/login.scss';
import $ from 'jquery'

$("#signin_button").on("click", function(event){
    console.log("email:" + $("#email").val() + "password: " +$("#password").val());
    let req= UserRepo.authUser($("#email").val());
    req.onsuccess= function(){
        console.log("user logged in:");
        console.log(req);
        let user= new User();
        user.fromObject(req.result);
        if($("#password").val() == user.password){
            $("#login-form").submit();
        }
        else{
            console.log("wrong password")
        }
    }

    req.onerror= function(event){
        console.log("can't log user");
        event.stopPropagation();
        console.log(false);
    } 
    
    console.log(req);

});
