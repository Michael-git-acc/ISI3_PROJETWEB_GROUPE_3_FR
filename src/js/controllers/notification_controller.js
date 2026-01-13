// controllers/notification_controller.js
import { Notification } from '../models/Alerts.js';
import { NotificationRepository } from '../repos/notification_repository.js';
import { LoanRepository } from '../repos/loan_repository.js';

export class NotificationController {
    constructor() {
        this.currentUser = 'user@example.com';
        this.notifications = [];
        this.filter = 'all'; // 'all', 'unread', 'alerts', 'insights'
        
        this.init();
    }

    async init() {
        await this.loadNotifications();
        await this.checkLoanNotifications(); // Vérifier les prêts pour générer des notifications
        this.setupEventListeners();
        this.displayNotifications();
        this.updateNotificationBadge();
    }

    async loadNotifications() {
        try {
            const notificationsData = await NotificationRepository.getByUser(this.currentUser);
            this.notifications = notificationsData.map(data => Notification.fromObject(data));
        } catch (error) {
            console.error('Error loading notifications:', error);
        }
    }

    async checkLoanNotifications() {
        try {
            // Charger tous les prêts de l'utilisateur
            const loansData = await LoanRepository.getByUser(this.currentUser);
            const loans = loansData.map(data => {
                const loan = {
                    id: data.id,
                    title: data.title,
                    dueDate: data.dueDate,
                    totalAmount: data.totalAmount,
                    amountPaid: data.amountPaid,
                    status: data.status,
                    type: data.type
                };
                
                // Calculer le montant restant
                loan.remainingAmount = loan.totalAmount - loan.amountPaid;
                return loan;
            });

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            // Vérifier les prêts échus prochainement (dans les 3 jours)
            const threeDaysFromNow = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);
            
            // Vérifier les prêts en retard
            const overdueLoans = loans.filter(loan => {
                const dueDate = new Date(loan.dueDate);
                dueDate.setHours(0, 0, 0, 0);
                return dueDate < today && loan.remainingAmount > 0;
            });

            // Vérifier les prêts échéance proche
            const dueSoonLoans = loans.filter(loan => {
                const dueDate = new Date(loan.dueDate);
                dueDate.setHours(0, 0, 0, 0);
                return dueDate >= today && dueDate <= threeDaysFromNow && loan.remainingAmount > 0;
            });

            // Générer les notifications pour les prêts en retard
            for (const loan of overdueLoans) {
                await this.createOverdueNotification(loan);
            }

            // Générer les notifications pour les prêts échéance proche
            for (const loan of dueSoonLoans) {
                await this.createDueSoonNotification(loan);
            }

            // Recharger les notifications après les avoir créées
            await this.loadNotifications();
        } catch (error) {
            console.error('Error checking loan notifications:', error);
        }
    }

    async createOverdueNotification(loan) {
        try {
            // Vérifier si une notification existe déjà pour ce prêt
            const existingNotifications = this.notifications.filter(n => 
                n.loanId === loan.id && n.type === 'overdue'
            );

            if (existingNotifications.length === 0) {
                const dueDate = new Date(loan.dueDate);
                const daysOverdue = Math.floor((new Date() - dueDate) / (1000 * 60 * 60 * 24));
                
                const notification = new Notification(
                    null,
                    'overdue',
                    'Overdue Loan Alert',
                    `Your loan "${loan.title}" is ${daysOverdue} day(s) overdue. Remaining amount: XAF${loan.remainingAmount.toFixed(2)}`,
                    'unread',
                    loan.id,
                    loan.title,
                    loan.dueDate,
                    loan.remainingAmount,
                    new Date().toISOString(),
                    this.currentUser
                );

                await NotificationRepository.save(notification);
                console.log('Created overdue notification for loan:', loan.title);
            }
        } catch (error) {
            console.error('Error creating overdue notification:', error);
        }
    }

    async createDueSoonNotification(loan) {
        try {
            // Vérifier si une notification existe déjà pour ce prêt
            const existingNotifications = this.notifications.filter(n => 
                n.loanId === loan.id && n.type === 'due_soon'
            );

            if (existingNotifications.length === 0) {
                const dueDate = new Date(loan.dueDate);
                const daysUntilDue = Math.floor((dueDate - new Date()) / (1000 * 60 * 60 * 24)) + 1;
                
                const notification = new Notification(
                    null,
                    'due_soon',
                    'Upcoming Loan Payment',
                    `Your loan "${loan.title}" payment of XAF${loan.remainingAmount.toFixed(2)} is due in ${daysUntilDue} day(s)`,
                    'unread',
                    loan.id,
                    loan.title,
                    loan.dueDate,
                    loan.remainingAmount,
                    new Date().toISOString(),
                    this.currentUser
                );

                await NotificationRepository.save(notification);
                console.log('Created due soon notification for loan:', loan.title);
            }
        } catch (error) {
            console.error('Error creating due soon notification:', error);
        }
    }

    displayNotifications() {
        const container = document.getElementById('notificationsContainer');
        if (!container) return;

        let filteredNotifications = this.notifications;

        // Appliquer le filtre
        if (this.filter === 'unread') {
            filteredNotifications = filteredNotifications.filter(n => n.status === 'unread');
        } else if (this.filter === 'alerts') {
            filteredNotifications = filteredNotifications.filter(n => 
                ['due_soon', 'overdue', 'payment_due', 'budget_alert'].includes(n.type)
            );
        } else if (this.filter === 'insights') {
            filteredNotifications = filteredNotifications.filter(n => 
                ['tip', 'success', 'info'].includes(n.type)
            );
        }

        if (filteredNotifications.length === 0) {
            container.innerHTML = this.getEmptyState();
            return;
        }

        // Séparer les notifications par type
        const alerts = filteredNotifications.filter(n => 
            ['due_soon', 'overdue', 'payment_due', 'budget_alert'].includes(n.type)
        );
        const insights = filteredNotifications.filter(n => 
            ['tip', 'success', 'info'].includes(n.type)
        );

        let html = '';

        // Afficher les alertes si elles existent
        if (alerts.length > 0) {
            html += `
                <h6 class="fw-bold text-danger mb-3 d-flex align-items-center gap-2">
                    <span class="bg-danger rounded-pill px-1 py-2"></span>
                    Alerts & Warnings
                </h6>
            `;
            
            alerts.forEach(notification => {
                html += this.getAlertCard(notification);
            });
        }

        // Afficher les insights si elles existent
        if (insights.length > 0) {
            html += `
                <h6 class="fw-bold text-primary mb-3 d-flex align-items-center gap-2 mt-4">
                    <span class="bg-primary rounded-pill px-1 py-2"></span>
                    Insights & Tips
                </h6>
            `;
            
            insights.forEach(notification => {
                html += this.getInsightCard(notification);
            });
        }

        // Afficher les notifications plus anciennes
        const olderNotifications = filteredNotifications.filter(n => 
            !['due_soon', 'overdue', 'payment_due', 'budget_alert', 'tip', 'success', 'info'].includes(n.type)
        );

        if (olderNotifications.length > 0) {
            html += `
                <h6 class="fw-bold text-muted mt-5 mb-3 text-uppercase">
                    Earlier this week
                </h6>
                <div class="row g-3">
            `;
            
            olderNotifications.forEach(notification => {
                html += this.getSimpleCard(notification);
            });
            
            html += '</div>';
        }

        container.innerHTML = html;
        this.setupNotificationButtons();
    }

    getAlertCard(notification) {
        const color = notification.getColor();
        const icon = notification.getIcon();
        const timeAgo = notification.getTimeAgo();
        
        return `
            <div class="card border-0 shadow-sm rounded-4 mb-3 ${notification.isUnread() ? 'border-start border-3 border-danger' : ''}">
                <div class="card-body d-flex gap-3">
                    <div class="bg-${color} bg-opacity-10 text-${color} rounded-3 d-flex align-items-center justify-content-center p-3">
                        <i class="bi ${icon} fs-5"></i>
                    </div>
                    <div class="flex-fill">
                        <div class="d-flex justify-content-between">
                            <span class="fw-semibold">${notification.title}</span>
                            <small class="text-muted">${timeAgo}</small>
                        </div>
                        <p class="text-muted mb-1">${notification.message}</p>
                        ${notification.loanId ? `
                            
                        ` : ''}
                        ${notification.isUnread() ? `
                            <button class="btn btn-sm btn-outline-secondary ms-2 mark-read-btn" data-id="${notification.id}">
                                Mark as read
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    getInsightCard(notification) {
        const color = notification.getColor();
        const icon = notification.getIcon();
        const timeAgo = notification.getTimeAgo();
        
        return `
            <div class="card border-0 shadow-sm rounded-4 mb-3">
                <div class="card-body d-flex gap-3">
                    <div class="bg-${color} bg-opacity-10 text-${color} rounded-3 d-flex align-items-center justify-content-center p-3">
                        <i class="bi ${icon} fs-5"></i>
                    </div>
                    <div class="flex-fill">
                        <div class="d-flex justify-content-between">
                            <span class="fw-semibold">${notification.title}</span>
                            <small class="text-muted">${timeAgo}</small>
                        </div>
                        <p class="text-muted mb-0">${notification.message}</p>
                        ${notification.isUnread() ? `
                            <button class="btn btn-sm btn-outline-secondary mt-2 mark-read-btn" data-id="${notification.id}">
                                Mark as read
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    getSimpleCard(notification) {
        const icon = notification.getIcon();
        const timeAgo = notification.getTimeAgo();
        
        return `
            <div class="col-12 col-md-6">
                <div class="card border-0 shadow-sm rounded-4">
                    <div class="card-body d-flex align-items-center gap-3">
                        <div class="bg-light rounded-circle p-3">
                            <i class="bi ${icon}"></i>
                        </div>
                        <div>
                            <span class="fw-semibold">${notification.title}</span><br>
                            <small class="text-muted">${timeAgo} · ${notification.type}</small>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getEmptyState() {
        return `
            <div class="text-center py-5">
                <i class="bi bi-bell-slash display-4 text-muted"></i>
                <h5 class="mt-3">No notifications</h5>
                <p class="text-muted">You're all caught up!</p>
            </div>
        `;
    }

    setupEventListeners() {
        // Filtres
        document.querySelectorAll('.notification-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.filter = e.target.dataset.filter;
                document.querySelectorAll('.notification-filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.displayNotifications();
            });
        });
        
        // Mark all as read
        const markAllReadBtn = document.getElementById('markAllReadBtn');
        if (markAllReadBtn) {
            markAllReadBtn.addEventListener('click', () => this.markAllAsRead());
        }
        
        // Clear all
        const clearAllBtn = document.getElementById('clearAllBtn');
        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', () => this.clearAllNotifications());
        }
    }

    setupNotificationButtons() {
        // Boutons "Mark as read"
        document.querySelectorAll('.mark-read-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                this.markAsRead(id);
            });
        });
        
        // Boutons "View loan"
        document.querySelectorAll('.view-loan-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const loanId = e.target.dataset.loanId;
                this.viewLoan(loanId);
            });
        });
    }

    async markAsRead(id) {
        try {
            await NotificationRepository.markAsRead(id);
            await this.loadNotifications();
            this.displayNotifications();
            this.updateNotificationBadge();
            this.showMessage('Notification marked as read', 'success');
        } catch (error) {
            console.error('Error marking notification as read:', error);
            this.showMessage('Error updating notification', 'error');
        }
    }

    async markAllAsRead() {
        try {
            await NotificationRepository.markAllAsRead(this.currentUser);
            await this.loadNotifications();
            this.displayNotifications();
            this.updateNotificationBadge();
            this.showMessage('All notifications marked as read', 'success');
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
            this.showMessage('Error updating notifications', 'error');
        }
    }

    async clearAllNotifications() {
        if (!confirm('Are you sure you want to clear all notifications?')) return;
        
        try {
            await NotificationRepository.clearAll(this.currentUser);
            await this.loadNotifications();
            this.displayNotifications();
            this.updateNotificationBadge();
            this.showMessage('All notifications cleared', 'success');
        } catch (error) {
            console.error('Error clearing notifications:', error);
            this.showMessage('Error clearing notifications', 'error');
        }
    }

    async updateNotificationBadge() {
        try {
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
            
            // Mettre à jour le compteur dans la page notifications
            const countElement = document.getElementById('unreadCount');
            if (countElement) {
                countElement.textContent = unreadCount;
            }
        } catch (error) {
            console.error('Error updating notification badge:', error);
        }
    }

    viewLoan(loanId) {
        // Rediriger vers la page des prêts avec focus sur le prêt spécifique
        window.location.href = `loan.html?loan=${loanId}`;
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
