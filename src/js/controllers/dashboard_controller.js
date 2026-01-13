

export class DashBoardController{
    transactionList= [];
    instance= new DashBoardController();
    constructor(){

    }

    static fetchAllTransactions() {
        TransactionRepo.getTransactionByUser(loggedInUser.email, function (transactions) {
            console.log('fetch');
            DashBoardController.instance.transactionList = transactions;
            DashBoardController.instance.filteredList = [...transactions];
            DashBoardController.updateDashboardStats();
            DashBoardController.displayRecentTransactions();
            DashBoardController.displayMobileTransactions();
            DashBoardController.updateTransactionCount();
            DashBoardController.initGraph();
        });
    }
}