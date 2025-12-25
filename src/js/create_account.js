import { UserRepo } from '../js/repos/user_repository'
import { User } from '../js/models/User'
import '../scss/login.scss';
import $ from 'jquery'
import { DatabaseProvider } from '../utils/classes/database_provider';

let dp= new DatabaseProvider();

$("#signup_button").on("click", function(event){
    console.log("email:" + $("#email").val() + "password: " +$("#password").val());
    let res= UserRepo.addUser(
        new User(
            1,
            $("#name").val(),
            $("#firstname").val(),
            $("#email").val(),
            $("#password").val(),
            "",
            0
        )
    );

    console.log(res);
});
