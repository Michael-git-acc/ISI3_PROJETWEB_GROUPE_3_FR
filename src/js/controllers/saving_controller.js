import { ObjectiveRepo } from '../repos/objective_repository';
import $ from 'jquery'
import { Objective } from '../models/Objective';
import { SavingRepo } from '../repos/saving_repository';
import { Saving } from '../models/Savings';
import { isNumber } from '../../utils/functions/functions'
import { alertBox } from '../../utils/elements/alert_box';
import { AlertButton } from '../../utils/classes/alert_button';

var loggedInUser=JSON.parse(localStorage.getItem("loggedInUser"));


export class SavingController{
    objectiveList=[];
    motifList= [
        "Emergency Fund",
        "Vacation",
        "Education",
        "Wedding",
        "Car",
        "Home Renovation",
        "Investment",
        "Retirement",
        "Debt Repayment",
        "Gifts",
        "Medical",
        "Business",
        "Moving",
        "Pet Care",
        "Shopping",
        "Other"
    ];

    goalIcons = {
        "Emergency Fund": "shield-exclamation",   // safety net / alert
        "Vacation": "sun",                        // travel / holiday
        "Education": "book",                      // learning
        "Wedding": "heart",                       // love / marriage
        "Car": "car-front",                       // vehicle
        "Home Renovation": "house",               // home
        "Investment": "graph-up",                 // growth chart
        "Retirement": "person-arms-up",           // relaxation / freedom
        "Debt Repayment": "cash-coin",            // money/coins
        "Gifts": "gift",                          // present
        "Medical": "heart-pulse",                 // health
        "Business": "briefcase",                  // work
        "Moving": "box-seam",                     // packing/moving box
        "Pet Care": "paw",                        // animal care
        "Shopping": "cart",                       // shopping cart
        "Other": "question-circle"                // generic/unknown
    };

    static instance= new SavingController();

    constructor(){

    }
    
    static fetchAllObjectives(){
        console.log(loggedInUser.email);
        let req= ObjectiveRepo.getAllUserObjectives(loggedInUser.email);
        req.onsuccess= function(){
            SavingController.instance.objectiveList=req.result.map(function(objective){
                let objective2= new Objective();
                objective2.fromObject(objective);
                return objective2;
            });
            console.log(SavingController.instance.objectiveList);
            SavingController.displayAllObjectives();

        }
    }

    static fundValidation(objective){
        let valid= true;
    
        if($("#saving_amount").val() == ""){
            $("#saving_amount_error").html("Veuillez remplir ce champ")
            valid= false;
        }else{
            if(!isNumber(parseInt($("#saving_amount").val()))){
                $("#saving_amount_error").html("Veuillez remplir ce champ")
                valid= false;
            }else{
                if($("#saving_amount").val()> loggedInUser.balance){
                    valid= false;
                    $("#saving_amount_error").html("Vous n'avez pas suffisamment de fonds dans votre compte")
                }
                if(objective.montantAtteint + parseInt($("#saving_amount").val()) > objective.montant){
                    valid= false;
                    console.log("montant trop élevé");
                }
            }
        }

        return valid;
    }

    static addFunds(objective){
        if(this.fundValidation(objective)){    
            let req= SavingRepo.countSavings()
            req.onsuccess= function(){
                let req2= SavingRepo.addSaving(
                    new Saving(
                        req.result + 1,
                        "",
                        objective.id,
                        parseInt($("#saving_amount").val()),
                        $("#saving_details").val(),
                        "",
                        loggedInUser.email
                    ),
                    objective
                );

                req2.onsuccess=function(){
                    let i= SavingController.instance.objectiveList.findIndex(function(value){
                        return value.id == objective.id;
                    })
                    if(i!=-1){
                        SavingController.instance.objectiveList[i].montantAtteint;
                    }
                    $("#close_funds").click();
                    SavingController.displayAllObjectives();
                }

            }
        }
    }

    static deleteObjective(objective){
        console.log(objective);
        ObjectiveRepo.deleteObjective(objective.id);
        console.log(objective);
        let i= SavingController.instance.objectiveList.indexOf(objective);
        SavingController.instance.objectiveList.splice(i,1);
        this.displayAllObjectives();
    }

    static displayAllObjectives(){
        $("#saving_objective_list").html("");
        let totalSaving=0;
        console.log(SavingController.instance.objectiveList)
        if(SavingController.instance.objectiveList == undefined){

        }
        else{
            
            for(var i in SavingController.instance.objectiveList){

                let objective=(SavingController.instance.objectiveList[i]);
                let taux=(objective.montantAtteint / objective.montant)*100;
                totalSaving+= objective.montantAtteint;
                console.log("totalSaving"+ totalSaving);
                $("#saving_objective_list").append(
                    `<div class="saving-objectives-box d-inline-block bg-light px-3 py-3 mb-2">
                        <div class="pb-2 d-flex">
                            <div class="saving-objectives-icons" style="background-color: ${objective.color};">
                                <div class="d-inline-block position-relative top-50 start-50 translate-middle">
                                    <i class="bi ${objective.icon}"></i>
                                </div>
                            </div>
                            <div class="d-inline-block p-1 saving_menu_title">
                                <h3 class="fs-3">${objective.objectiveName}</h3>
                                <span class="text-custom-light-gray">Buying in Dec 2024</span>
                            </div>
                            <div class="d-inline-block">
                                <div class="btn-group">
                                    <button class="saving_menu_button" data-bs-toggle="dropdown" aria-expanded="false">
                                        <i class="bi bi-option"></i>
                                    </button>
                                    <ul class="dropdown-menu">
                                        <li>
                                            <span class="dropdown-item" id="add_funds_menu_button-${objective.id}" data-bs-toggle='offcanvas' data-bs-target='#offcanvas_add_funds' aria-controls='offcanvas_add_funds'>
                                                Add funds
                                            </span>
                                            <span class="dropdown-item" id="modify_objective_menu_button-${objective.id}" data-bs-toggle="offcanvas" data-bs-target="#offcanvas_new_goal" aria-controls="offcanvas_new_goal">
                                                Modify this objective
                                            </span>
                                            <span class="dropdown-item text-danger" id="delete_funds_menu_button-${objective.id}" data-bs-toggle="offcanvas" data-bs-target="#alert-box" aria-controls="alert-box">
                                                Delete
                                            </span>

                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                        <div class="row mb-2">
                            <div class="col-8">
                                <h2 class="d-inline">${objective.montantAtteint}</h2> <span class="text-custom-light-gray">/${objective.montant}</span> 
                            </div>
                            <div class="col text-end">${taux} %</div>
                        </div>
                        <div class="progress mb-3" role="progressbar" aria-label="Success example" aria-valuenow="${taux}" aria-valuemin="0" aria-valuemax="100">
                            <div class="progress-bar" style="width: ${taux}%; background-color:${objective.color}"></div>
                        </div>
                        <div class="d-flex w-100">
                            <div class="btn btn-custom-light-blue text-custom-blue w-50 me-3" id='${objective.id}-edit-button'>Edit</div>
                            <div class="btn btn-custom-blue text-light w-50" id='${objective.id}-add-button' data-bs-toggle='offcanvas' data-bs-target='#offcanvas_add_funds' aria-controls='offcanvas_add_funds'>Add Funds</div>
                        </div>
                        
                    </div>
                    `
                );
                
                $(`#${objective.id}-add-button`).on("click", function(){
                    $("#offcanvas_goal_title").html("New Goal");
                    console.log("click on add funds button");
                    $("#submit_new_saving").off("click");
                    $("#submit_new_saving").on("click",function(){
                        console.log("click on add funds button" + objective.id);
                        SavingController.addFunds(objective);
                    });
                })
                
                $(`#add_funds_menu_button-${objective.id}`).on("click", function(){
                    $("#offcanvas_goal_title").html("New Goal");
                    console.log("click on add funds button");
                    $("#submit_new_saving").off("click");
                    $("#submit_new_saving").on("click",function(){
                        console.log("click on add funds button" + objective.id);
                        SavingController.addFunds(objective);
                    });
                })

                $(`#${objective.id}-edit-button`).on("click",function(){
                    $("#amount").val(objective.montant);
                    $("#goal").val(objective.objectiveName);
                    $("#motif").val(objective.motif);
                    $("#goal_color").val(objective.color);
                    $("#offcanvas_goal_title").html("Modify Goal");
                    $("#submit_new_goal_form").off("click");
                    $("#submit_new_goal_form").html("Modify the goal");
                    $("#submit_new_goal_form").on("click",function(){
                        SavingController.saveNewGoal(objective);
                    });
                    $("#amount").off("keyup");
                    $("#amount").on("keyup",function(){
                        $("#amount_error").html("")
                        if($("#amount").val() == ""){
                            $("#amount_error").html("Veuillez remplir ce champ")
                            valid= false;
                        }else{
                            if(!isNumber(parseInt($("#amount").val()))){
                                $("#amount_error").html("Veuillez remplir une valeur valide Ex: 1500");
                            }
                            else{
                                if(objective != null){
                                    if(objective.montantAtteint > parseInt($("#amount").val())){
                                        $("#amount_error").html("Si vous remplissez un nouvel objectif inférieur à votre somme déjà épargnée nous mettrons le surplus dans votre no Purpose saving");
                                    }
                                }
                            }

                        }
                    });
                });
                
                $(`#delete_funds_menu_button-${objective.id}`).on("click", function(){
                    console.log(objective);
                    alertBox(
                        "Deleting",
                        `Are you sure you want to delete
                        <span class="more-info-alert"> If you delete this objective the amount of money you already saved will be saved in your no Purpose saving</span>`,
                        [
                            new AlertButton("Cancel","btn btn-custom-blue"),
                            new AlertButton("Yes", "btn btn-danger", function(){
                                console.log(objective);
                                console.log("yes alert");
                                SavingController.deleteObjective(objective);
                            })
                        ],
                        true
                    )
                    $("#submit_new_saving").on("click",function(){
                        console.log("click on add funds button" + objective.id);
                        SavingController.addFunds(objective);
                    });
                })
                
                $(`#modify_objective_menu_button-${objective.id}`).on("click", function(){
                    $("#amount").val(objective.montant);
                    $("#goal").val(objective.objectiveName);
                    $("#motif").val(objective.motif);
                    $("#goal_color").val(objective.color);
                    $("#offcanvas_goal_title").html("Modify Goal");
                    $("#submit_new_goal_form").off("click");
                    $("#submit_new_goal_form").html("Modify the goal");
                    $("#submit_new_goal_form").on("click",function(){
                        SavingController.saveNewGoal(objective);
                    });
                    $("#amount").off("keyup");
                    $("#amount").on("keyup",function(){
                        $("#amount_error").html("")
                        if($("#amount").val() == ""){
                            $("#amount_error").html("Veuillez remplir ce champ")
                            valid= false;
                        }else{
                            if(!isNumber(parseInt($("#amount").val()))){
                                $("#amount_error").html("Veuillez remplir une valeur valide Ex: 1500");
                            }
                            else{
                                if(objective != null){
                                    if(objective.montantAtteint > parseInt($("#amount").val())){
                                        $("#amount_error").html("Si vous remplissez un nouvel objectif inférieur à votre somme déjà épargnée nous mettrons le surplus dans votre no Purpose saving");
                                    }
                                }
                            }

                        }
                    });
                    
                });

            }
            console.log(totalSaving)
            $("#totalSaving").html(totalSaving);
        }
    }

    static fillMotifSelect(){
        let options = "";
        for(let motif of SavingController.instance.motifList){
            options += `<option value="${motif}">${motif}</option>`;
        } 
        
        $("#motif").html(
            options
        );
    }

    static validateSaveNewGoal(objective){
        let valid= true;
        

        if($("#amount").val() == ""){
            $("#amount_error").html("Veuillez remplir ce champ")
            valid= false;
        }else{
            if(!isNumber(parseInt($("#amount").val()))){
                $("#amount_error").html("Veuillez remplir ce champ")
                valid= false;
            }
            else{
                if(objective != null){
                    if(objective.montantAtteint > parseInt($("#amount").val())){

                    }
                }
            }

        }

        if($("#goal").val()==""){
            $("#goal_error").html("Veuillez remplir ce champ")
            valid= false;
        }
        
        return valid;
    }

    static saveNewGoal(objective){
        if(this.validateSaveNewGoal(objective)){
            console.log( $("#motif").val() + $("#details").val());
            let newObjective=new Objective(
                objective == null? SavingController.instance.objectiveList != undefined ? SavingController.instance.objectiveList.length + 1 : 1 : objective.id,
                $("#motif").val(),
                $("#goal").val(),
                parseInt($("#amount").val()),
                $("#motif").val(),
                "bi-clock-history",
                "",
                loggedInUser.email,
                objective == null ? 0 : objective.montantAtteint,
                "",
                $("#goal_color").val(),
            );

            let req= ObjectiveRepo.addObjective(
                newObjective
            )

            req.onsuccess= function(){
                console.log("objective saved")
                if(objective == null){
                    SavingController.instance.objectiveList.unshift(newObjective);
                }else{
                    for(let i in SavingController.instance.objectiveList){
                        if(SavingController.instance.objectiveList[i].id == objective.id){
                            SavingController.instance.objectiveList[i] = newObjective;
                        }
                    }
                }
                $("#close_goal").click();
                SavingController.displayAllObjectives()
            }

            req.onerror= function(){

            }
        }
    }
}