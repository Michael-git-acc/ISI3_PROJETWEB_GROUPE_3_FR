import { UserRepo } from '../js/repos/user_repository'
import { User } from '../js/models/User'
import '../scss/create_account.scss';
import $ from 'jquery'
import { DatabaseProvider } from '../utils/classes/database_provider';

function validator(){
    let valid=true;
    if($("#name").val() == ""){
        $("#name_error").html("Fill this field please");
        valid= false; 
    }
    
    if($("#firstname").val() == ""){

    }
    
    if($("#email").val() == ""){
        $("#email_error").html("Fill this field please");
        valid= false;
    }
    else{
        let req= UserRepo.getUserByMail($("#email").val());
        req.onsuccess= function(){
            if(req.result != undefined){
                $("#email_error").html("This email is already used");
                valid= false;
            }
        }
    }

    if($("#password").val() == ""){
        $("#password_error").html("Fill this field please");
        valid= false;
    }else{
        if($("#password").val() != $("#confirm_password").val()){
            $("#confirm_password_error").html("The password doesn't correspond");
            valid= false;
        }
    }

    return valid;

}

$("#signup_button").on("click", function(event){
    $(".field_error").html("");

    if(validator()){
        
        console.log(UserRepo.countUser());
        let res= UserRepo.addUser(
            new User(
                1,
                $("#name").val(),
                $("#firstname").val(),
                $("#email").val(),
                $("#password").val(),
                "",
                0
            ),
            function(){
                const toastTrigger = document.getElementById('liveToastBtn');
                const toastLiveExample = document.getElementById('liveToast');
                $("#toast_body").html(`Welcome ${$("#name").val() + " " + $("#firstname").val()}`);
                
                if (toastTrigger) {
                    const toastBootstrap = bootstrap.Toast.getOrCreateInstance(toastLiveExample);
                    toastBootstrap.show();
                    
                }
                setTimeout(function(){
                    window.location.href = "../views/dashboard/dashboard.html";
                });
            }
        );

        console.log(res);
    }
    else{

    }
});
