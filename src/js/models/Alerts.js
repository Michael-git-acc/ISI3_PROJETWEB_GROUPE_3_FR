// models/Notification.js
export class Notification {
    constructor(id = null, type = '', title = '', message = '', status = 'unread', 
                loanId = null, loanTitle = '', dueDate = '', amount = 0, 
                createdAt = '', auteur = '') {
        this.id = id;
        this.type = type; // 'due_soon', 'overdue', 'payment_due', 'budget_alert', 'tip'
        this.title = title;
        this.message = message;
        this.status = status || 'unread'; // 'unread', 'read', 'archived'
        this.loanId = loanId;
        this.loanTitle = loanTitle || '';
        this.dueDate = dueDate || '';
        this.amount = parseFloat(amount) || 0;
        this.createdAt = createdAt || new Date().toISOString();
        this.auteur = auteur || 'user@example.com';
    }

    static fromObject(obj) {
        return new Notification(
            obj.id,
            obj.type,
            obj.title,
            obj.message,
            obj.status,
            obj.loanId,
            obj.loanTitle,
            obj.dueDate,
            obj.amount,
            obj.createdAt,
            obj.auteur
        );
    }

    toObject() {
        return {
            id: this.id,
            type: this.type,
            title: this.title,
            message: this.message,
            status: this.status,
            loanId: this.loanId,
            loanTitle: this.loanTitle,
            dueDate: this.dueDate,
            amount: this.amount,
            createdAt: this.createdAt,
            auteur: this.auteur
        };
    }

    getIcon() {
        const icons = {
            'due_soon': 'bi-calendar-exclamation',
            'overdue': 'bi-exclamation-triangle',
            'payment_due': 'bi-receipt',
            'budget_alert': 'bi-cart',
            'tip': 'bi-lightbulb',
            'success': 'bi-check-circle',
            'info': 'bi-info-circle'
        };
        return icons[this.type] || 'bi-bell';
    }

    getColor() {
        const colors = {
            'due_soon': 'warning',
            'overdue': 'danger',
            'payment_due': 'warning',
            'budget_alert': 'danger',
            'tip': 'primary',
            'success': 'success',
            'info': 'secondary'
        };
        return colors[this.type] || 'primary';
    }

    getTimeAgo() {
        const now = new Date();
        const created = new Date(this.createdAt);
        const diffMs = now - created;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        
        return created.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    markAsRead() {
        this.status = 'read';
        return this;
    }

    markAsArchived() {
        this.status = 'archived';
        return this;
    }

    isUnread() {
        return this.status === 'unread';
    }
}
