import { TransactionRepo } from "../repos/transaction_repository";

import { Chart, DoughnutController ,ArcElement, Tooltip, Legend } from 'chart.js'; 
Chart.register(ArcElement, DoughnutController,Tooltip, Legend);
var loggedInUser=JSON.parse(localStorage.getItem("loggedInUser"));

export class DashBoardController{
    transactionList= [];
    expenseMap = new Map();
    static instance= new DashBoardController();
    constructor(){

    }

    categoryIcons = {
        salary: "currency-dollar", // Salaire → money icon 
        freelance: "briefcase", // Freelance → work/briefcase 
        investment: "graph-up", // Investissement → growth chart 
        food: "cup-straw", // Nourriture → cup/meal 
        transport: "truck", // Transport → truck/car 
        shopping: "cart", // Shopping → cart 
        entertainment: "controller", // Divertissement → game controller 
        bills: "file-text", // Factures → document/text 
        health: "heart-pulse", // Santé → heart/medical 
        education: "book", // Éducation → book 
        other: "question-circle"        // Other → generic/question mark
    };

    categories= ["Salaire","Freelance","Investissement","Nourriture","Transport","Shopping","Divertissement","Factures","Santé","Éducation","Autre"]

    static updateChartType(type) {
            const ctx = document.getElementById('materialsChart').getContext('2d');
            //Detruire l'instance existante si elle existe
            // if (materialsChart) {
            //     materialsChart.destroy();
            // }
    
            //Donnees par defaut si aucune donnee de consommation n'est fournie
            const defaultData = {
                labels: Array.from(DashBoardController.instance.expenseMap.keys()),
                values: Array.from(DashBoardController.instance.expenseMap.values())
            };
            let colors=[];
            let colorsBorder=[]
            for(let i=0; i<Array.from(DashBoardController.instance.expenseMap.values()).length;i++){
                let red=Math.floor(Math.random() * 255);
                let green=Math.floor(Math.random() * 255);
                let blue=Math.floor(Math.random() * 255);
                colors.unshift(`rgba(${red},${green},${blue},0.5)`);
                colorsBorder.unshift(`rgba(${red},${green},${blue},1)`);
            }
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
                        backgroundColor: type === 'pie' || type  === 'doughnut' ? colors : 'rgba(0, 123, 255, 0.5)', // Couleur unique pour bar/line
                        borderColor: type === 'pie' || type === 'doughnut' ? colorsBorder : 'rgba(0, 123, 255, 1)', // Couleurs des bordures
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
            let materialsChart = new Chart(ctx, config);
        }
    

    static buildDataGraphExpense(){
        for(let transaction of DashBoardController.instance.transactionList){
            if(transaction.type=="dépense"){
                if(DashBoardController.instance.expenseMap.has(transaction.motif)){
                    DashBoardController.instance.expenseMap.set(transaction.motif,transaction.montant + DashBoardController.instance.expenseMap.get(transaction.motif));
                }
                else{
                    DashBoardController.instance.expenseMap.set(transaction.motif,transaction.montant)
                }
            }
        }
    }
    
    static initGraph(){
        if(DashBoardController.instance.transactionList){
            DashBoardController.buildDataGraphExpense();
            
            console.log(DashBoardController.instance.expenseMap);
            DashBoardController.updateChartType('doughnut');
        }
    }

    static fetchAllTransactions() {
        TransactionRepo.getTransactionByUser(loggedInUser.email, function (transactions) {
            console.log('fetch');
            DashBoardController.instance.transactionList = transactions;
            // DashBoardController.instance.filteredList = [...transactions];
            // DashBoardController.updateDashboardStats();
            // DashBoardController.displayRecentTransactions();
            // DashBoardController.displayMobileTransactions();
            // DashBoardController.updateTransactionCount();
            DashBoardController.initGraph();
            DashBoardController.initialize();
            DashBoardController.displayLastTranactions();
        });
    }

    static initialize(){
        let totalExpenses=0;
        let totalRevenues=0;  
        for(let transaction of DashBoardController.instance.transactionList){
            if(transaction.type=="dépense"){
                totalExpenses += transaction.montant;
            }else if(transaction.type=="revenu"){
                totalRevenues += transaction.montant;
            }
        }

        $("#balance").html(loggedInUser.balance);
        $("#income").html(totalRevenues);
        $("#spendings").html(totalExpenses);
    }

    static displayLastTranactions(){
        for(let i= DashBoardController.instance.transactionList.length -1; i>= Math.max(0, DashBoardController.instance.transactionList.length -5); i--){
            let transaction= DashBoardController.instance.transactionList[i];
            
            let icon= DashBoardController.instance.categoryIcons[transaction.motif] ? DashBoardController.instance.categoryIcons[transaction.motif] : "question-circle";
            let transactionRow= `
                <div class="list-group-item bg-transparent d-flex justify-content-between align-items-center border-0 px-0">
                    <div><i class="bi bi-${icon} me-3 p-2 bg-white rounded shadow-sm"></i> ${transaction.motif}</div>
                    <span class="fw-bold">${transaction.montant} FCFA <i class="bi bi-chevron-right small text-muted ms-2"></i></span>
                </div>`;
        
            $("#lastTransactions").append(transactionRow);
        }
    }
}