import { UserRepo } from '../js/repos/user_repository.js'
import { User } from '../js/models/User.js';
// import '../scss/login.scss';
// import $ from 'jquery'

function validator(){
    let valid=true;
    if($("#email").val() == ""){
        $("#email_error").html("Fill this field please");
        valid= false;
    }
    else{
        let req= UserRepo.getUserByMail($("#email").val());
        req.onsuccess= function(){
            if(req.result == undefined){
                $("#email_error").html("There is no user with this email");
                valid= false;
            }else{
                let user = new User();
                user.fromObject(req.result);
                if($("#password").val() != user.password){
                    $("#password_error").html("The password is wrong");
                    valid= false;
                }
            }
        }
    }

    if($("#password").val() == ""){
        $("#password_error").html("Fill this field please");
        valid= false;
    }

    return valid;

}
$(document).ready(function(){
    $("#signin_button").on("click", function(event){
        $(".field_error").html("");

        if(validator()){
            let req= UserRepo.authUser($("#email").val());
            req.onsuccess= function(){
                console.log("user logged in:");
                console.log(req);
                let user= new User();
                user.fromObject(req.result);
                localStorage.setItem("loggedInUser", JSON.stringify(req.result));
                localStorage.setItem("remember_me", $("#remember_me").prop('checked') +"");
                $("#login-form").submit();

            }

            req.onerror= function(event){
                console.log("can't log user");
                event.stopPropagation();
                console.log(false);
            } 
            
            console.log(req);
        }
    });
});