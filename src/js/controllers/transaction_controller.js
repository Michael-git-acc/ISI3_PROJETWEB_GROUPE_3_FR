import { TransactionRepo } from '../repos/transaction_repository';
import $ from 'jquery';
import { alertBox } from "../../utils/elements/alert_box";
import { AlertButton } from "../../utils/classes/alert_button";

var loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

export class TransactionController {
    transactionList = [];
    filteredList = [];
    currentFilters = {
        type: 'all',
        category: 'all',
        dateFilter: 'all',
        searchTerm: ''
    };
    static instance = new TransactionController();
    mobileItemsToShow = 5;

    constructor() {}

    static fetchAllTransactions() {
        TransactionRepo.getTransactionByUser(loggedInUser.email, function (transactions) {
            TransactionController.instance.transactionList = transactions;
            TransactionController.instance.filteredList = [...transactions];
            TransactionController.updateDashboardStats();
            TransactionController.displayRecentTransactions();
            TransactionController.displayMobileTransactions();
            TransactionController.updateTransactionCount();
        });
    }

    static updateDashboardStats() {
        if (!TransactionController.instance.transactionList || TransactionController.instance.transactionList.length === 0) {
            TransactionController.resetStats();
            return;
        }

        const incomeTransactions = TransactionController.instance.transactionList.filter(
            t => t.type === "revenu"
        );
        const expenseTransactions = TransactionController.instance.transactionList.filter(
            t => t.type === "dépense"
        );

        // Calculate totals
        const totalIncome = incomeTransactions.reduce((sum, t) => sum + parseFloat(t.montant), 0);
        const totalExpenses = expenseTransactions.reduce((sum, t) => sum + parseFloat(t.montant), 0);
        const totalSpending = totalExpenses;
        const balance = totalIncome - totalExpenses;

        // Format with FCFA
        const formatFCFA = (amount) => {
            return amount.toLocaleString('fr-FR') + ' FCFA';
        };

        // Update mobile stats
        $(".mobile-total-amount").text(formatFCFA(totalSpending));
        $("#mobileBalance").text(`Solde: ${formatFCFA(balance)}`);
        
        // Update desktop stats
        $("#desktopTotalSpending").text(formatFCFA(totalSpending));
        $("#totalIncome").text(formatFCFA(totalIncome));
        $("#totalExpenses").text(formatFCFA(totalExpenses));

        // Calculate changes (simplified - you can implement actual comparison)
        const incomeChange = '+12%';
        const expenseChange = '+5%';
        $("#incomeChange").text(`${incomeChange} vs mois dernier`);
        $("#expenseChange").text(`${expenseChange} vs mois dernier`);

        // Update month chart
        TransactionController.updateMonthChart();
    }

    static resetStats() {
        const formatFCFA = (amount) => amount.toLocaleString('fr-FR') + ' FCFA';
        
        $(".mobile-total-amount").text(formatFCFA(0));
        $("#mobileBalance").text(`Solde: ${formatFCFA(0)}`);
        $("#desktopTotalSpending").text(formatFCFA(0));
        $("#totalIncome").text(formatFCFA(0));
        $("#totalExpenses").text(formatFCFA(0));
        $("#incomeChange").text('+0% vs mois dernier');
        $("#expenseChange").text('+0% vs mois dernier');
    }

    static updateMonthChart() {
        // Create simple month chart
        const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
        const chartHtml = days.map(day => `
            <div class="mobile-day">
                <div class="mobile-day-letter">${day}</div>
                <div class="mobile-day-status"></div>
            </div>
        `).join('');
        
        $("#mobileMonthChart").html(chartHtml);
    }

    static displayRecentTransactions() {
        if (!TransactionController.instance.filteredList || TransactionController.instance.filteredList.length === 0) {
            TransactionController.showNoTransactions();
            return;
        }

        // Sort by date (most recent first)
        const sortedTransactions = [...TransactionController.instance.filteredList].sort(
            (a, b) => new Date(b.date) - new Date(a.date)
        );

        // Display in desktop table
        TransactionController.updateDesktopTable(sortedTransactions);
    }

    static updateDesktopTable(transactions) {
        const tableBody = $("#desktopTransactionTable");
        
        if (transactions.length === 0) {
            TransactionController.showNoTransactions();
            return;
        }

        let tableHtml = '';
        
        transactions.forEach(transaction => {
            const iconClass = TransactionController.getIconClass(transaction.categorie);
            const iconBgClass = TransactionController.getIconBgClass(transaction.categorie);
            const dateFormatted = TransactionController.formatDate(transaction.date);
            const amountFormatted = TransactionController.formatAmount(transaction.montant, transaction.type);
            
            tableHtml += `
                <tr class="activity-row">
                    <td>
                        <div class="checkbox-wrap">
                            <input type="checkbox" class="transaction-checkbox" data-id="${transaction.id}">
                            <div class="custom-check"></div>
                        </div>
                    </td>
                    <td>
                        <div class="d-flex gap-3 align-items-center">
                            <div class="service-icon ${iconBgClass}">
                                <i class="bi ${iconClass}"></i>
                            </div>
                            <div>
                                <strong>${transaction.motif}</strong><br>
                                <small class="text-muted">${transaction.description || ''}</small>
                            </div>
                        </div>
                    </td>
                    <td>${TransactionController.getCategoryName(transaction.categorie)}</td>
                    <td>${dateFormatted}</td>
                    <td>
                        <span class="status-badge bg-success-subtle text-success">${transaction.status || 'Complété'}</span>
                    </td>
                    <td class="${transaction.type === 'revenu' ? 'text-success' : 'text-danger'} fw-bold">
                        ${amountFormatted}
                    </td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${transaction.id}">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
        
        tableBody.html(tableHtml);
        
        // Attach delete handlers
        $('.delete-btn').off('click').on('click', function() {
            const transactionId = $(this).data('id');
            const transaction = TransactionController.instance.filteredList.find(t => t.id === transactionId);
            
            if (transaction) {
                alertBox(
                    "Suppression",
                    "Voulez-vous vraiment supprimer cette transaction ?",
                    [
                        new AlertButton("Annuler", "btn btn-secondary"),
                        new AlertButton(
                            "Supprimer",
                            "btn btn-danger",
                            function () {
                                TransactionController.deleteTransaction(transaction);
                            }
                        )
                    ],
                    true
                );
            }
        });
    }

    static displayMobileTransactions() {
        const mobileList = $("#mobileTransactionList");
        
        if (!TransactionController.instance.filteredList || TransactionController.instance.filteredList.length === 0) {
            mobileList.html(`
                <div class="text-center text-muted py-5">
                    <i class="bi bi-arrow-left-right" style="font-size: 2rem; opacity: 0.5;"></i>
                    <p class="mt-3">Aucune transaction</p>
                    <button class="btn btn-primary mt-2" id="addFirstTransactionMobile">
                        <i class="bi bi-plus-circle me-2"></i> Ajouter transaction
                    </button>
                </div>
            `);
            return;
        }

        // Sort by date (most recent first)
        const sortedTransactions = [...TransactionController.instance.filteredList].sort(
            (a, b) => new Date(b.date) - new Date(a.date)
        );

        // Limit number of items for mobile
        const transactionsToShow = sortedTransactions.slice(0, TransactionController.instance.mobileItemsToShow);

        let mobileHtml = '';
        
        transactionsToShow.forEach(transaction => {
            const iconClass = TransactionController.getIconClass(transaction.categorie);
            const iconBgClass = TransactionController.getIconBgClass(transaction.categorie);
            const dateFormatted = TransactionController.formatMobileDate(transaction.date);
            const amountFormatted = TransactionController.formatAmount(transaction.montant, transaction.type);
            
            mobileHtml += `
                <div class="mobile-transaction-item">
                    <div class="d-flex align-items-center">
                        <div class="mobile-transaction-icon ${iconBgClass}">
                            <i class="bi ${iconClass}"></i>
                        </div>
                        <div class="mobile-transaction-details">
                            <div class="mobile-transaction-title">${transaction.motif}</div>
                            <div class="mobile-transaction-category">
                                ${TransactionController.getCategoryName(transaction.categorie)} • ${dateFormatted}
                            </div>
                        </div>
                    </div>
                    <div class="text-end">
                        <div class="mobile-transaction-amount ${transaction.type === 'revenu' ? 'text-success' : 'text-danger'}">
                            ${amountFormatted}
                        </div>
                        <button class="btn btn-sm btn-outline-danger mt-2 delete-mobile-btn" data-id="${transaction.id}">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });
        
        mobileList.html(mobileHtml);
        
        // Attach delete handlers for mobile
        $('.delete-mobile-btn').off('click').on('click', function() {
            const transactionId = $(this).data('id');
            const transaction = TransactionController.instance.filteredList.find(t => t.id === transactionId);
            
            if (transaction) {
                alertBox(
                    "Suppression",
                    "Voulez-vous vraiment supprimer cette transaction ?",
                    [
                        new AlertButton("Annuler", "btn btn-secondary"),
                        new AlertButton(
                            "Supprimer",
                            "btn btn-danger",
                            function () {
                                TransactionController.deleteTransaction(transaction);
                            }
                        )
                    ],
                    true
                );
            }
        });
        
        // Update transaction count
        TransactionController.updateTransactionCount();
    }

    static showNoTransactions() {
        $("#desktopTransactionTable").html(`
            <tr>
                <td colspan="7" class="text-center text-muted py-5">
                    <i class="bi bi-arrow-left-right" style="font-size: 2rem; opacity: 0.5;"></i>
                    <p class="mt-3">Aucune transaction</p>
                    <button class="btn btn-primary mt-2" id="addFirstTransaction">
                        <i class="bi bi-plus-circle me-2"></i> Ajouter votre première transaction
                    </button>
                </td>
            </tr>
        `);
    }

    static updateTransactionCount() {
        const count = TransactionController.instance.filteredList.length;
        $("#transactionCount").text(`${count} transaction${count !== 1 ? 's' : ''}`);
    }

    static filterTransactions(type) {
        TransactionController.instance.currentFilters.type = type;
        TransactionController.applyFilters();
    }

    static applyFilters(category = null, type = null, dateFilter = null) {
        if (category !== null) TransactionController.instance.currentFilters.category = category;
        if (type !== null) TransactionController.instance.currentFilters.type = type;
        if (dateFilter !== null) TransactionController.instance.currentFilters.dateFilter = dateFilter;

        let filtered = [...TransactionController.instance.transactionList];

        // Apply type filter
        if (TransactionController.instance.currentFilters.type !== 'all') {
            filtered = filtered.filter(t => t.type === TransactionController.instance.currentFilters.type);
        }

        // Apply category filter
        if (TransactionController.instance.currentFilters.category !== 'all') {
            filtered = filtered.filter(t => t.categorie === TransactionController.instance.currentFilters.category);
        }

        // Apply date filter
        if (TransactionController.instance.currentFilters.dateFilter !== 'all') {
            const now = new Date();
            switch(TransactionController.instance.currentFilters.dateFilter) {
                case 'last30days':
                    const thirtyDaysAgo = new Date();
                    thirtyDaysAgo.setDate(now.getDate() - 30);
                    filtered = filtered.filter(t => new Date(t.date) >= thirtyDaysAgo);
                    break;
                case 'last7days':
                    const sevenDaysAgo = new Date();
                    sevenDaysAgo.setDate(now.getDate() - 7);
                    filtered = filtered.filter(t => new Date(t.date) >= sevenDaysAgo);
                    break;
                case 'thismonth':
                    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                    filtered = filtered.filter(t => new Date(t.date) >= startOfMonth);
                    break;
                case 'lastmonth':
                    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
                    filtered = filtered.filter(t => {
                        const date = new Date(t.date);
                        return date >= startOfLastMonth && date <= endOfLastMonth;
                    });
                    break;
            }
        }

        // Apply search filter
        if (TransactionController.instance.currentFilters.searchTerm) {
            const searchTerm = TransactionController.instance.currentFilters.searchTerm.toLowerCase();
            filtered = filtered.filter(t => 
                t.motif.toLowerCase().includes(searchTerm) || 
                (t.description && t.description.toLowerCase().includes(searchTerm)) ||
                TransactionController.getCategoryName(t.categorie).toLowerCase().includes(searchTerm)
            );
        }

        TransactionController.instance.filteredList = filtered;
        
        // Update displays
        TransactionController.displayRecentTransactions();
        TransactionController.displayMobileTransactions();
    }

    static searchTransactions(searchTerm) {
        TransactionController.instance.currentFilters.searchTerm = searchTerm;
        TransactionController.applyFilters();
    }

    static deleteTransaction(transactionObj) {
        // Delete from database
        TransactionRepo.deleteTransaction(transactionObj, loggedInUser);

        // Remove from lists
        const index = TransactionController.instance.transactionList.findIndex(
            t => t.id === transactionObj.id
        );
        
        if (index !== -1) {
            TransactionController.instance.transactionList.splice(index, 1);
        }

        // Update filtered list
        TransactionController.applyFilters();
        
        // Update dashboard stats
        TransactionController.updateDashboardStats();
    }

    static addTransaction(transaction) {
        // Generate ID if not present
        if (!transaction.id) {
            transaction.id = 'trans_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        }

        // Add to database
        if (transaction.type === "revenu") {
            TransactionRepo.addRevenue(transaction, loggedInUser,function(){
                console.log("revenue added")
            });
        } else {
            TransactionRepo.addExpense(transaction, loggedInUser);
        }

        // Add to list
        TransactionController.instance.transactionList.unshift(transaction);
        
        // Update filtered list
        TransactionController.applyFilters();
        
        // Update dashboard stats
        TransactionController.updateDashboardStats();
    }

    // Helper methods
    static getIconClass(category) {
        const iconMap = {
            "salary": "bi-currency-exchange",
            "freelance": "bi-laptop",
            "investment": "bi-graph-up",
            "food": "bi-cart",
            "transport": "bi-car-front",
            "shopping": "bi-bag",
            "entertainment": "bi-music-note",
            "bills": "bi-lightning-charge",
            "health": "bi-heart",
            "education": "bi-book",
            "other": "bi-cash"
        };
        return iconMap[category] || "bi-cash";
    }

    static getIconBgClass(category) {
        const bgMap = {
            "salary": "bg-success-subtle text-success",
            "freelance": "bg-info-subtle text-info",
            "investment": "bg-warning-subtle text-warning",
            "food": "bg-warning-subtle text-warning",
            "transport": "bg-primary-subtle text-primary",
            "shopping": "bg-secondary-subtle text-secondary",
            "entertainment": "bg-success-subtle text-success",
            "bills": "bg-danger-subtle text-danger",
            "health": "bg-info-subtle text-info",
            "education": "bg-warning-subtle text-warning",
            "other": "bg-light text-dark"
        };
        return bgMap[category] || "bg-light text-dark";
    }

    static getCategoryName(category) {
        const nameMap = {
            "salary": "Salaire",
            "freelance": "Freelance",
            "investment": "Investissement",
            "food": "Nourriture",
            "transport": "Transport",
            "shopping": "Shopping",
            "entertainment": "Divertissement",
            "bills": "Factures",
            "health": "Santé",
            "education": "Éducation",
            "other": "Autre"
        };
        return nameMap[category] || category;
    }

    static formatDate(dateString) {
        if (!dateString) return "";
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', { 
            day: 'numeric', 
            month: 'short', 
            year: 'numeric' 
        });
    }

    static formatMobileDate(dateString) {
        if (!dateString) return "";
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return "Aujourd'hui";
        if (diffDays === 1) return "Hier";
        if (diffDays < 7) return `Il y a ${diffDays} jours`;
        
        return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    }

    static formatAmount(amount, type) {
        const formatted = parseFloat(amount).toLocaleString('fr-FR');
        return `${type === 'revenu' ? '+' : '-'}${formatted} FCFA`;
    }
}

// Initialize on page load
$(document).ready(function() {
    if (typeof TransactionController !== 'undefined') {
        TransactionController.fetchAllTransactions();
    }
});