import $ from 'jquery';
import '../scss/dashboard.scss'

import { displayMenu } from './menu';
import { DashBoardController } from './controllers/dashboard_controller';


var loggedInUser=JSON.parse(localStorage.getItem("loggedInUser"));


if (localStorage.getItem("darkMode") === "enabled") {
    $("body").attr("data-bs-theme", "dark");
}else{
    $("body").attr("data-bs-theme", "light");
}


if(!loggedInUser){
    window.location.href = "../authentication/login.html";
}

//Instance globale du diagramme
let materialsChart = null;

const items = document.querySelectorAll("#stack .card");
let index = 0;
function render() {
    items.forEach((item, i) => {
        const offset = (i - index + items.length) % items.length;
        // Carte centrale
        if (offset === 0) {
            item.style.transform = "translate(-50%, -50%) scale(1)";
            item.style.filter = "blur(0)";
            item.style.opacity = "1";
            item.style.zIndex = 10;
        }
        // Carte juste derrière
        else if (offset === 1) {
            item.style.transform = "translate(-50%, -50%) translate(20px, 20px) scale(0.95)";
            item.style.filter = "blur(1.5px)";
            item.style.opacity = "0.8";
            item.style.zIndex = 5;
        }
        // Autres cartes (encore plus derrière)
        else {
            item.style.transform = "translate(-50%, -50%) translate(40px, 40px) scale(0.9)";
            item.style.filter = "blur(3px)";
            item.style.opacity = "0.5";
            item.style.zIndex = 1;
        }
        item.style.position = "absolute";
        item.style.top = "50%";
        item.style.left = "50%";
    });
}

function rotate(direction) {
    index = (index + direction + items.length) % items.length;
    render();
}
// Initialisation
render();


// window.updateChartType = updateChartType;

function updateProgress(currentValue, maxValue){
    const progressBar = document.getElementById('paymentProgress');
    if(!progressBar) return;

    const pourcentage = Math.min((currentValue / maxValue) * 100, 100);

    progressBar.style.width = pourcentage + '%';
    progressBar.setAttribute('aria-valuenow', pourcentage.toFixed(0));

    progressBar.classList.remove('bg-success', 'bg-warning', 'bg-danger');
    if(pourcentage < 50){
        progressBar.classList.add('bg-success');
    }else if(pourcentage < 80){
        progressBar.classList.add('bg-warning');
    }else{
        progressBar.classList.add('bg-danger');
    }
}

$(document).ready(function (){
    displayMenu();
    let min = 100;
    let max = 2000;
    updateProgress(min, max);
    $("#prix").html(`${min} / ${max} FCFA `);
    let timeoutID= setTimeout(function(){
        DashBoardController.fetchAllTransactions();
        clearTimeout(timeoutID);
    },200);
    
});

$("#rotate-btn").click(function (){
    rotate(1);
});

