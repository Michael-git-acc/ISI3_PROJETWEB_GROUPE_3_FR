// controllers/loan_controller.js
import { Loan } from '../models/Loans.js';
import { LoanRepository } from '../repos/loan_repository.js';

export class LoanController {
    constructor() {
        this.currentUser = 'user@example.com';
        this.loans = [];
        this.history = [];
        this.filter = 'all';
        this.searchTerm = '';
        this.historyFilter = 'all';
        
        this.init();
    }

    async init() {
        await this.loadLoans();
        await this.loadHistory();
        await this.updateNotificationBadge(); // AJOUTÉ ICI
        this.setupEventListeners();
        this.displayLoans();
    }

    async loadLoans() {
        try {
            const loansData = await LoanRepository.getByUser(this.currentUser);
            this.loans = loansData.map(data => Loan.fromObject(data));
            this.updateStats();
        } catch (error) {
            console.error('Error loading loans:', error);
            this.showMessage('Error loading loans', 'error');
        }
    }

    async loadHistory() {
        try {
            this.history = await LoanRepository.getHistory(this.currentUser);
        } catch (error) {
            console.error('Error loading history:', error);
            this.history = [];
        }
    }

    displayLoans() {
        const container = document.getElementById('loansContainer');
        if (!container) return;

        let filteredLoans = this.loans;

        if (this.filter !== 'all') {
            if (this.filter === 'payable') {
                filteredLoans = filteredLoans.filter(loan => loan.isPayable());
            } else if (this.filter === 'receivable') {
                filteredLoans = filteredLoans.filter(loan => loan.isReceivable());
            } else if (this.filter === 'active') {
                filteredLoans = filteredLoans.filter(loan => loan.status !== 'paid');
            } else if (this.filter === 'due_soon') {
                const today = new Date();
                const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
                filteredLoans = filteredLoans.filter(loan => {
                    const dueDate = new Date(loan.dueDate);
                    return dueDate >= today && dueDate <= nextWeek && loan.getRemainingAmount() > 0;
                });
            } else if (this.filter === 'overdue') {
                const today = new Date();
                filteredLoans = filteredLoans.filter(loan => {
                    const dueDate = new Date(loan.dueDate);
                    return dueDate < today && loan.getRemainingAmount() > 0;
                });
            }
        }

        if (this.searchTerm) {
            const term = this.searchTerm.toLowerCase();
            filteredLoans = filteredLoans.filter(loan => 
                loan.title.toLowerCase().includes(term) || 
                loan.description.toLowerCase().includes(term) ||
                loan.creditor.toLowerCase().includes(term)
            );
        }

        if (filteredLoans.length === 0) {
            container.innerHTML = this.getEmptyState();
            return;
        }

        container.innerHTML = filteredLoans.map(loan => this.getLoanCard(loan)).join('');
        this.setupCardButtons();
    }

    getLoanCard(loan) {
        const percent = Math.round(loan.getPaymentPercentage());
        const remaining = loan.getRemainingAmount();
        const isPayable = loan.isPayable();
        const sign = isPayable ? '-' : '+';
        const statusText = this.getStatusText(loan.status);

        return `
            <div class="col-12 col-md-6 col-lg-4">
                <div class="card shadow-sm  ${isPayable ? 'payable' : 'receivable'}">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start">
                            <div class="d-flex gap-3 align-items-center">
                                <div class="avatar bg-light text-${loan.color} rounded-circle">
                                    ${loan.title.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h6 class="mb-0 fw-bold">${loan.title}</h6>
                                    <small class="text-muted">${loan.description}</small>
                                </div>
                            </div>
                            <div class="text-end">
                                <h6 class="fw-bold text-${loan.color} mb-1">${sign}XAF${loan.totalAmount.toFixed(2)}</h6>
                                <span class="badge bg-${loan.color}-subtle text-${loan.color} rounded-pill">
                                    ${statusText}
                                </span>
                            </div>
                        </div>
                        
                        <div class="d-flex justify-content-between align-items-center mt-3">
                            <small class="text-muted">Paid: <strong>XAF${loan.amountPaid.toFixed(2)}</strong></small>
                            <small class="text-muted">Remaining: <strong>XAF${remaining.toFixed(2)}</strong></small>
                            <small class="fw-bold text-${loan.color}">${percent}%</small>
                        </div>
                        
                        <div class="progress mt-2">
                            <div class="progress-bar bg-${loan.color}" style="width: ${percent}%"></div>
                        </div>
                        
                        <div class="d-flex justify-content-between align-items-center mt-3">
                            <small class="text-muted">
                                <i class="bi bi-calendar"></i> ${this.formatDate(loan.dueDate)}
                            </small>
                            <div class="d-flex gap-2">
                                <button class="btn btn-outline-primary btn-sm payment-btn" data-id="${loan.id}" title="Add Payment">
                                    <i class="bi bi-plus-circle"></i>
                                </button>
                                <button class="btn btn-outline-secondary btn-sm edit-btn" data-id="${loan.id}" title="Edit">
                                    <i class="bi bi-pencil"></i>
                                </button>
                                <button class="btn btn-outline-danger btn-sm delete-btn" data-id="${loan.id}" title="Delete">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getEmptyState() {
        return `
            <div class="col-12">
                <div class="empty-state">
                    <i class="bi bi-wallet2"></i>
                    <h5>No loans found</h5>
                    <p class="text-muted">Add your first loan</p>
                </div>
            </div>
        `;
    }

    getStatusText(status) {
        const statusMap = {
            'unpaid': 'Unpaid',
            'in_progress': 'In Progress',
            'paid': 'Paid',
            'overdue': 'Overdue'
        };
        return statusMap[status] || status;
    }

    formatDate(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    setupEventListeners() {
        const addBtn = document.getElementById('addLoanBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.openModal());
        }
        
        const saveBtn = document.getElementById('saveLoanBtn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveLoan());
        }
        
        const viewReportBtn = document.getElementById('viewReportBtn');
        if (viewReportBtn) {
            viewReportBtn.addEventListener('click', () => this.openReportModal());
        }
        
        const viewHistoryBtn = document.getElementById('viewHistoryBtn');
        if (viewHistoryBtn) {
            viewHistoryBtn.addEventListener('click', () => this.openHistoryModal());
        }
        
        document.querySelectorAll('.history-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.historyFilter = e.target.dataset.filter;
                document.querySelectorAll('.history-filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.displayHistory();
            });
        });
        
        const savePaymentBtn = document.getElementById('savePaymentBtn');
        if (savePaymentBtn) {
            savePaymentBtn.addEventListener('click', () => this.savePayment());
        }
        
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.filter = e.target.dataset.filter;
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.displayLoans();
            });
        });
        
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchTerm = e.target.value;
                this.displayLoans();
            });
        }
        
        // AJOUTÉ: Événement pour le bouton de notifications
        const notificationsBtn = document.getElementById('notificationsBtn');
        if (notificationsBtn) {
            notificationsBtn.addEventListener('click', () => {
                window.location.href = 'notification.html';
            });
        }
    }

    setupCardButtons() {
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = e.target.closest('.edit-btn').dataset.id;
                this.editLoan(id);
            });
        });
        
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = e.target.closest('.delete-btn').dataset.id;
                this.deleteLoan(id);
            });
        });
        
        document.querySelectorAll('.payment-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = e.target.closest('.payment-btn').dataset.id;
                this.openPaymentModal(id);
            });
        });
    }

    openModal(loan = null) {
        const modalElement = document.getElementById('loanModal');
        if (!modalElement) return;
        
        const modal = new bootstrap.Modal(modalElement);
        
        if (loan) {
            document.getElementById('modalTitle').textContent = 'Edit Loan';
            document.getElementById('loanId').value = loan.id;
            document.getElementById('loanTitle').value = loan.title;
            document.getElementById('loanDescription').value = loan.description;
            document.getElementById('loanTotalAmount').value = loan.totalAmount;
            document.getElementById('loanAmountPaid').value = loan.amountPaid;
            document.getElementById('loanType').value = loan.type;
            document.getElementById('loanCreditor').value = loan.creditor;
            document.getElementById('loanDueDate').value = loan.dueDate;
            document.getElementById('loanInterestRate').value = loan.interestRate;
        } else {
            document.getElementById('modalTitle').textContent = 'Add New Loan';
            document.getElementById('loanForm').reset();
            document.getElementById('loanId').value = '';
            document.getElementById('loanDueDate').value = new Date().toISOString().split('T')[0];
        }
        
        modal.show();
    }

    async saveLoan() {
        const form = document.getElementById('loanForm');
        if (!form) return;
        
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        const loanIdValue = document.getElementById('loanId').value;
        const isUpdate = loanIdValue !== null && loanIdValue !== undefined && loanIdValue !== '';
        
        let oldAmountPaid = 0;
        let oldTotalAmount = 0;
        let loanTitle = '';
        
        if (isUpdate) {
            const existingLoan = this.loans.find(l => l.id === parseInt(loanIdValue, 10));
            if (existingLoan) {
                oldAmountPaid = existingLoan.amountPaid;
                oldTotalAmount = existingLoan.totalAmount;
                loanTitle = existingLoan.title;
            }
        }

        const loanData = {
            id: isUpdate ? parseInt(loanIdValue, 10) : null,
            type: document.getElementById('loanType').value,
            title: document.getElementById('loanTitle').value,
            description: document.getElementById('loanDescription').value,
            totalAmount: parseFloat(document.getElementById('loanTotalAmount').value),
            amountPaid: parseFloat(document.getElementById('loanAmountPaid').value),
            status: 'unpaid',
            creditor: document.getElementById('loanCreditor').value,
            dueDate: document.getElementById('loanDueDate').value,
            interestRate: parseFloat(document.getElementById('loanInterestRate').value) || 0,
            auteur: this.currentUser
        };

        const loan = new Loan(
            loanData.id,
            loanData.type,
            loanData.title,
            loanData.description,
            loanData.totalAmount,
            loanData.amountPaid,
            loanData.status,
            loanData.creditor,
            loanData.dueDate,
            loanData.interestRate,
            new Date().toISOString(),
            loanData.auteur
        );

        const validation = loan.validate();
        if (!validation.isValid) {
            this.showMessage(validation.errors.join('<br>'), 'error');
            return;
        }

        try {
            const savedId = await LoanRepository.save(loan);
            
            // Save to history
            const historyEntry = {
                loanId: savedId,
                loanTitle: loan.title,
                actionType: isUpdate ? 'modification' : 'creation',
                description: isUpdate ? `Modified loan "${loan.title}"` : `Created new loan "${loan.title}"`,
                oldValue: isUpdate ? { 
                    amountPaid: oldAmountPaid, 
                    totalAmount: oldTotalAmount,
                    title: loanTitle
                } : null,
                newValue: { 
                    amountPaid: loan.amountPaid, 
                    totalAmount: loan.totalAmount,
                    title: loan.title
                },
                auteur: this.currentUser
            };
            
            await LoanRepository.saveHistory(historyEntry);
            
            // If amount paid changed, also record as payment
            if (isUpdate && loanData.amountPaid !== oldAmountPaid) {
                const paymentDiff = loanData.amountPaid - oldAmountPaid;
                if (paymentDiff > 0) {
                    const paymentHistory = {
                        loanId: savedId,
                        loanTitle: loan.title,
                        actionType: 'payment',
                        description: `Payment of XAF${paymentDiff.toFixed(2)} on "${loan.title}"`,
                        amount: paymentDiff,
                        oldValue: { amountPaid: oldAmountPaid },
                        newValue: { amountPaid: loan.amountPaid },
                        auteur: this.currentUser
                    };
                    await LoanRepository.saveHistory(paymentHistory);
                }
            }
            
            const modalElement = document.getElementById('loanModal');
            if (modalElement) {
                const modal = bootstrap.Modal.getInstance(modalElement);
                if (modal) modal.hide();
            }
            
            this.showMessage(isUpdate ? 'Loan updated!' : 'Loan added!', 'success');
            await this.loadLoans();
            await this.loadHistory();
            this.displayLoans();
        } catch (error) {
            this.showMessage('Error saving loan: ' + error.message, 'error');
        }
    }

    async editLoan(id) {
        try {
            const loanData = await LoanRepository.getById(id);
            
            if (loanData) {
                const loan = Loan.fromObject(loanData);
                this.openModal(loan);
            } else {
                this.showMessage('Loan not found. ID: ' + id, 'error');
            }
        } catch (error) {
            this.showMessage('Error loading loan: ' + error.message, 'error');
        }
    }

    async deleteLoan(id) {
        if (!confirm('Are you sure you want to delete this loan?')) return;
        
        const numericId = parseInt(id, 10);

        try {
            const loanData = await LoanRepository.getById(numericId);
            
            if (loanData) {
                // Save to history BEFORE deletion
                const historyEntry = {
                    loanId: numericId,
                    loanTitle: loanData.title,
                    actionType: 'deletion',
                    description: `Deleted loan "${loanData.title}" (XAF${loanData.totalAmount.toFixed(2)})`,
                    oldValue: loanData,
                    auteur: this.currentUser
                };
                await LoanRepository.saveHistory(historyEntry);
            }
            
            await LoanRepository.delete(numericId);
            
            this.showMessage('Loan deleted!', 'success');
            await this.loadLoans();
            await this.loadHistory();
            this.displayLoans();
        } catch (error) {
            this.showMessage('Error deleting loan: ' + error.message, 'error');
        }
    }

    openPaymentModal(id) {
        const numericId = parseInt(id, 10);
        const loan = this.loans.find(l => l.id === numericId);
        
        if (!loan) {
            this.showMessage('Loan not found', 'error');
            return;
        }
        
        const modalElement = document.getElementById('paymentModal');
        if (!modalElement) return;
        
        document.getElementById('paymentLoanId').value = numericId;
        document.getElementById('paymentLoanTitle').textContent = loan.title;
        document.getElementById('paymentRemaining').textContent = `XAF${loan.getRemainingAmount().toFixed(2)}`;
        document.getElementById('paymentAmount').value = '';
        document.getElementById('paymentAmount').max = loan.getRemainingAmount();
        
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
    }

    async savePayment() {
        const loanId = parseInt(document.getElementById('paymentLoanId').value, 10);
        const paymentAmount = parseFloat(document.getElementById('paymentAmount').value);
        
        if (isNaN(paymentAmount) || paymentAmount <= 0) {
            this.showMessage('Please enter a valid payment amount', 'error');
            return;
        }
        
        const loan = this.loans.find(l => l.id === loanId);
        if (!loan) {
            this.showMessage('Loan not found', 'error');
            return;
        }
        
        const remaining = loan.getRemainingAmount();
        if (paymentAmount > remaining) {
            this.showMessage(`Payment amount cannot exceed remaining amount (XAF${remaining.toFixed(2)})`, 'error');
            return;
        }
        
        try {
            const oldAmountPaid = loan.amountPaid;
            loan.amountPaid += paymentAmount;
            loan.updateStatus();
            
            await LoanRepository.save(loan);
            
            // Save payment to history
            const historyEntry = {
                loanId: loanId,
                loanTitle: loan.title,
                actionType: 'payment',
                description: `Payment of XAF${paymentAmount.toFixed(2)} on "${loan.title}"`,
                amount: paymentAmount,
                oldValue: { amountPaid: oldAmountPaid },
                newValue: { amountPaid: loan.amountPaid },
                auteur: this.currentUser
            };
            await LoanRepository.saveHistory(historyEntry);
            
            const modalElement = document.getElementById('paymentModal');
            if (modalElement) {
                const modal = bootstrap.Modal.getInstance(modalElement);
                if (modal) modal.hide();
            }
            
            this.showMessage(`Payment of XAF${paymentAmount.toFixed(2)} recorded!`, 'success');
            await this.loadLoans();
            await this.loadHistory();
            this.displayLoans();
        } catch (error) {
            this.showMessage('Error recording payment: ' + error.message, 'error');
        }
    }

    openReportModal() {
        const modalElement = document.getElementById('reportModal');
        if (!modalElement) return;
        
        const stats = this.calculateDetailedStats();
        
        // Calculations for new design
        const payables = this.loans.filter(loan => loan.isPayable());
        const receivables = this.loans.filter(loan => loan.isReceivable());
        
        const totalPayable = payables.reduce((sum, loan) => sum + loan.totalAmount, 0);
        const totalPayablePaid = payables.reduce((sum, loan) => sum + loan.amountPaid, 0);
        const payableRemaining = totalPayable - totalPayablePaid;
        
        const totalReceivable = receivables.reduce((sum, loan) => sum + loan.totalAmount, 0);
        const totalReceivablePaid = receivables.reduce((sum, loan) => sum + loan.amountPaid, 0);
        const receivableRemaining = totalReceivable - totalReceivablePaid;
        
        const netBalance = totalReceivable - totalPayable;
        const healthPercentage = totalPayable > 0 ? (totalPayablePaid / totalPayable) * 100 : 100;
        
        // Update new sections
        document.getElementById('reportDebtsPaid').textContent = totalPayablePaid.toFixed(2);
        document.getElementById('reportDebtsRemaining').textContent = payableRemaining.toFixed(2);
        document.getElementById('reportCreditsReceived').textContent = totalReceivablePaid.toFixed(2);
        document.getElementById('reportCreditsRemaining').textContent = receivableRemaining.toFixed(2);
        document.getElementById('reportNetBalanceAmount').textContent = `${netBalance >= 0 ? '+' : '-'}XAF${Math.abs(netBalance).toFixed(2)}`;
        document.getElementById('reportNetBalanceText').textContent = netBalance >= 0 ? 
            'Your credits exceed your debts' : 'Your debts exceed your credits';
        document.getElementById('reportNetBalanceAmount').className = netBalance >= 0 ? 
            'fw-bold text-success' : 'fw-bold text-danger';
        
        // Due Date
        document.getElementById('reportDueAmount').textContent = `+XAF${stats.totalDueSoon.toFixed(2)}`;
        const duePercentage = stats.totalDueSoon > 0 ? 50 : 0;
        document.getElementById('reportDuePercentage').textContent = `${duePercentage}%`;
        document.getElementById('reportDueProgress').style.width = `${duePercentage}%`;
        
        // Repayment Health
        const healthPercent = Math.round(healthPercentage);
        document.getElementById('reportHealthPercentage').textContent = `${healthPercent}%`;
        document.getElementById('reportHealthText').textContent = `${healthPercent}%`;
        document.getElementById('reportHealthProgress').style.width = `${healthPercent}%`;
        
        // New statistics: Overdue loans
        const overdueLoans = this.loans.filter(loan => loan.status === 'overdue');
        const totalOverdue = overdueLoans.reduce((sum, loan) => sum + loan.getRemainingAmount(), 0);
        document.getElementById('reportOverdueCount').textContent = overdueLoans.length;
        document.getElementById('reportOverdueAmount').textContent = `XAF${totalOverdue.toFixed(2)}`;
        
        // New statistics: Active loans
        const activeLoans = this.loans.filter(loan => loan.status !== 'paid');
        const totalActive = activeLoans.reduce((sum, loan) => sum + loan.getRemainingAmount(), 0);
        document.getElementById('reportActiveCount').textContent = activeLoans.length;
        document.getElementById('reportActiveAmount').textContent = `XAF${totalActive.toFixed(2)}`;
        
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
    }

    getMonthName(monthIndex) {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                       'July', 'August', 'September', 'October', 'November', 'December'];
        return months[monthIndex];
    }

    calculateDetailedStats() {
        const payables = this.loans.filter(loan => loan.isPayable());
        const receivables = this.loans.filter(loan => loan.isReceivable());
        const today = new Date();
        const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        
        const totalPayable = payables.reduce((sum, loan) => sum + loan.totalAmount, 0);
        const totalPayablePaid = payables.reduce((sum, loan) => sum + loan.amountPaid, 0);
        const totalReceivable = receivables.reduce((sum, loan) => sum + loan.totalAmount, 0);
        const totalReceivablePaid = receivables.reduce((sum, loan) => sum + loan.amountPaid, 0);
        
        const dueSoonLoans = this.loans.filter(loan => {
            const dueDate = new Date(loan.dueDate);
            return dueDate >= today && dueDate <= nextWeek && loan.getRemainingAmount() > 0;
        });
        const totalDueSoon = dueSoonLoans.reduce((sum, loan) => sum + loan.getRemainingAmount(), 0);
        
        const overdueLoans = this.loans.filter(loan => {
            const dueDate = new Date(loan.dueDate);
            return dueDate < today && loan.getRemainingAmount() > 0;
        });
        const totalOverdue = overdueLoans.reduce((sum, loan) => sum + loan.getRemainingAmount(), 0);
        
        return {
            totalPayable,
            totalPayablePaid,
            totalReceivable,
            totalReceivablePaid,
            payablePercentage: totalPayable > 0 ? (totalPayablePaid / totalPayable) * 100 : 0,
            receivablePercentage: totalReceivable > 0 ? (totalReceivablePaid / totalReceivable) * 100 : 0,
            totalDueSoon,
            dueSoonCount: dueSoonLoans.length,
            totalOverdue,
            overdueCount: overdueLoans.length,
            netBalance: totalReceivable - totalPayable
        };
    }

    openHistoryModal() {
        const modalElement = document.getElementById('historyModal');
        if (!modalElement) return;
        
        this.displayHistory();
        
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
    }

    displayHistory() {
        const container = document.getElementById('historyContainer');
        if (!container) return;
        
        let filteredHistory = this.history;
        
        if (this.historyFilter === 'payments') {
            filteredHistory = filteredHistory.filter(h => h.actionType === 'payment');
        } else if (this.historyFilter === 'modifications') {
            filteredHistory = filteredHistory.filter(h => ['creation', 'modification', 'deletion'].includes(h.actionType));
        }
        
        if (filteredHistory.length === 0) {
            container.innerHTML = `
                <div class="text-center py-5 text-muted">
                    <i class="bi bi-clock-history" style="font-size: 48px;"></i>
                    <p class="mt-3">No history entries found</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = filteredHistory.map(entry => this.getHistoryItem(entry)).join('');
    }

    getHistoryItem(entry) {
        const icons = {
            'creation': 'bi-plus-circle text-success',
            'modification': 'bi-pencil text-primary',
            'deletion': 'bi-trash text-danger',
            'payment': 'bi-cash-coin text-warning'
        };
        
        const icon = icons[entry.actionType] || 'bi-circle';
        let date = new Date();
        if (entry.date) {
            date = new Date(entry.date);
        }
        const formattedDate = date.toLocaleDateString('en-US', { 
            day: '2-digit', 
            month: 'short', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        return `
            <div class="history-item d-flex align-items-start gap-3 p-3 border-bottom">
                <div class="history-icon">
                    <i class="bi ${icon}" style="font-size: 1.5rem;"></i>
                </div>
                <div class="flex-grow-1">
                    <p class="mb-1 fw-medium">${entry.description}</p>
                    <small class="text-muted">
                        <i class="bi bi-clock me-1"></i>${formattedDate}
                    </small>
                    ${entry.amount ? `<span class="badge bg-success ms-2">+XAF${entry.amount.toFixed(2)}</span>` : ''}
                </div>
            </div>
        `;
    }

    updateStats() {
        const payables = this.loans.filter(loan => loan.isPayable());
        const receivables = this.loans.filter(loan => loan.isReceivable());
        
        const totalPayable = payables.reduce((sum, loan) => sum + loan.totalAmount, 0);
        const totalPaid = payables.reduce((sum, loan) => sum + loan.amountPaid, 0);
        const totalReceivable = receivables.reduce((sum, loan) => sum + loan.totalAmount, 0);
        
        const healthPercentage = totalPayable > 0 ? (totalPaid / totalPayable) * 100 : 100;

        const totalPayablesEl = document.getElementById('totalPayables');
        if (totalPayablesEl) {
            totalPayablesEl.textContent = `XAF${totalPayable.toFixed(2)}`;
        }
        
        const totalReceivablesEl = document.getElementById('totalReceivables');
        if (totalReceivablesEl) {
            totalReceivablesEl.textContent = `XAF${totalReceivable.toFixed(2)}`;
        }
        
        const healthPercentageEl = document.getElementById('healthPercentage');
        if (healthPercentageEl) {
            healthPercentageEl.textContent = `${Math.round(healthPercentage)}%`;
        }
        
        const healthText = document.getElementById('healthText');
        if (healthText) {
            healthText.innerHTML = `You have paid <strong>${Math.round(healthPercentage)}%</strong> of your loans`;
        }
    }

    // AJOUTÉ: Méthode pour mettre à jour le badge de notifications
    async updateNotificationBadge() {
        try {
            // Importer dynamiquement le repository de notifications
            const { NotificationRepository } = await import('../repos/notification_repository.js');
            const unreadCount = await NotificationRepository.getUnreadCount(this.currentUser);
            
            // Mettre à jour le badge dans le header
            const badgeElement = document.getElementById('notificationBadge');
            if (badgeElement) {
                if (unreadCount > 0) {
                    badgeElement.textContent = unreadCount;
                    badgeElement.classList.remove('d-none');
                } else {
                    badgeElement.classList.add('d-none');
                }
            }
        } catch (error) {
            console.error('Error updating notification badge:', error);
            // Si le module n'existe pas encore, c'est normal (au premier lancement)
        }
    }

    showMessage(message, type = 'info') {
        let toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
            toastContainer.id = 'toastContainer';
            document.body.appendChild(toastContainer);
        }

        const colors = {
            success: 'bg-success',
            error: 'bg-danger',
            warning: 'bg-warning',
            info: 'bg-primary'
        };

        const toast = document.createElement('div');
        toast.className = `toast align-items-center text-white ${colors[type] || 'bg-primary'} border-0`;
        
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;

        toastContainer.appendChild(toast);
        const bsToast = new bootstrap.Toast(toast, { autohide: true, delay: 3000 });
        bsToast.show();

        toast.addEventListener('hidden.bs.toast', () => {
            toast.remove();
        });
    }
}
