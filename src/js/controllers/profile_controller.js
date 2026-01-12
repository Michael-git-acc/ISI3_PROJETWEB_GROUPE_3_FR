import $ from 'jquery';

export class ProfileController {
    constructor() {}

    static initPage(user) {
        if (user) {
            $("#userName").html(`${user.name} ${user.firstname}`);
            $("#userFull").val(`${user.name} ${user.firstname}`);
            $("#userEmail").val(user.email);
            $("#userPhone").val(user.phone);
            
                $("#userBalance").text(`FCFA ${user.balance}`);
            }
        }
    }

