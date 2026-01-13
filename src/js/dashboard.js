import $ from 'jquery';
import '../scss/dashboard.scss'

import { displayMenu } from './menu';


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
    // Rotation circulaire
    function rotate(direction) {
        index = (index + direction + items.length) % items.length;
        render();
    }
    // Initialisation
    render();


    //Mettre a jour le diagramme
    function updateChartType(type) {
        const ctx = document.getElementById('materialsChart').getContext('2d');
        //Detruire l'instance existante si elle existe
        if (materialsChart) {
            materialsChart.destroy();
        }

        //Donnees par defaut si aucune donnee de consommation n'est fournie
        const defaultData = {
            labels: ['Transport', 'Shopping', 'Food'],
            values: [300, 500, 200]
        };

        // Utilise les donnees de la base de donnees si disponibles
        const chartData = defaultData;

        //Configuration du diagramme
        const config = {
            type: type, // Definit le type (bar, line, pie, doughnut)
            data: {
                labels: chartData.labels, // Etiquettes de l'axe X
                datasets: [{
                    label: 'Vos Statistiques', //Etiquette du dataset
                    data:  chartData.values, //Donnees
                    backgroundColor: type === 'pie' || type  === 'doughnut' ? [
                        'rgba(0, 123, 255, 0.5)', // Transport
                        'rgba(40, 167, 69, 0.5)', // Shopping
                        'rgba(255, 99, 132, 0.5)' // Food
                    ] : 'rgba(0, 123, 255, 0.5)', // Couleur unique pour bar/line
                    borderColor: type === 'pie' || type === 'doughnut' ? [
                        'rgba(0, 123, 255, 1)',
                        'rgba(40, 167, 69, 1)',
                        'rgba(255, 99, 132, 1)'
                    ] : 'rgba(0, 123, 255, 1)', // Couleurs des bordures
                    borderWidth: 1, //  largeur de bordure
                    tension: type  === 'line' ? 0.4 : 0 // Courbure lisses  pour diagramme en ligne
                }]
            },
            options: {
                responsive: true, // Adapte a la taille du conteneur
                maintainAspectRatio: false, // Permet une hauteur personnalisee
                scales: type === 'pie'  || type === 'doughnut' ? {} : { // Desactive les axes pour pie/doughnut
                    y: {
                        beginAtZero:  true, // Commence l'axe Y a 0
                        title: {
                            display: true,
                            text: 'Tarifs' // Etiquette de l'axe Y
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Reason'  // Etiquette de l'axe X
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: type === 'pie' || type  === 'doughnut' // Affiche la legende pour pie/doughnut
                    }
                }
            }
        };
        materialsChart = new Chart(ctx, config);
    }
    // window.updateChartType = updateChartType;

    function ajoutDepense(){
        alert("Une depense s'apprete a etre ajoutee !");
    }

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
        updateProgress(1000, 2000);
        
    });

    document.addEventListener('DOMContentLoaded', () => {
        updateChartType('bar'); // graphe par défaut

        //gestion du dropdown
        // document.querySelectorAll('.dropdown-item').forEach(item => {
        //         item.addEventListener('click', (e) => {
        //             e.preventDefault();
                    
        //             const type = item.dataset.chart;
        //             updateChartType(type);
        //         });
        //     });
        });