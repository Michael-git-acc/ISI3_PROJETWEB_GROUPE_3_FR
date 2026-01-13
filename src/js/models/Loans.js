 // models/Loans.js
export class Loan {
    constructor(id = null, type = '', title = '', description = '', totalAmount = 0, 
                amountPaid = 0, status = 'unpaid', creditor = '', dueDate = '', 
                interestRate = 0, createdAt = '', auteur = '') {
        this.id = id;
        this.type = type;
        this.title = title;
        this.description = description;
        this.totalAmount = parseFloat(totalAmount) || 0;
        this.amountPaid = parseFloat(amountPaid) || 0;
        this.status = status || 'unpaid';
        this.creditor = creditor;
        this.dueDate = dueDate;
        this.interestRate = parseFloat(interestRate) || 0;
        this.createdAt = createdAt || new Date().toISOString();
        this.auteur = auteur;
        
        // Calculer le statut initial
        this.updateStatus();
    }

    static fromObject(obj) {
        return new Loan(
            obj.id,
            obj.type,
            obj.title,
            obj.description,
            obj.totalAmount,
            obj.amountPaid,
            obj.status,
            obj.creditor,
            obj.dueDate,
            obj.interestRate,
            obj.createdAt,
            obj.auteur
        );
    }

    toObject() {
        return {
            id: this.id,
            type: this.type,
            title: this.title,
            description: this.description,
            totalAmount: this.totalAmount,
            amountPaid: this.amountPaid,
            status: this.status,
            creditor: this.creditor,
            dueDate: this.dueDate,
            interestRate: this.interestRate,
            createdAt: this.createdAt,
            auteur: this.auteur
        };
    }

    getRemainingAmount() {
        return Math.max(0, this.totalAmount - this.amountPaid);
    }

    getPaymentPercentage() {
        return this.totalAmount > 0 ? Math.min(100, (this.amountPaid / this.totalAmount) * 100) : 0;
    }

    isPayable() {
        return this.type === 'payable';
    }

    isReceivable() {
        return this.type === 'receivable';
    }

    get color() {
        const colors = {
            'payable': 'danger',
            'receivable': 'success'
        };
        return colors[this.type] || 'primary';
    }

    updateStatus() {
        const remaining = this.getRemainingAmount();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        let dueDate = null;
        if (this.dueDate) {
            dueDate = new Date(this.dueDate);
            dueDate.setHours(0, 0, 0, 0);
        }
        
        if (remaining <= 0) {
            this.status = 'paid';
        } else if (dueDate && dueDate < today) {
            this.status = 'overdue';
        } else if (this.amountPaid > 0) {
            this.status = 'in_progress';
        } else {
            this.status = 'unpaid';
        }
        return this.status;
    }

    validate() {
        const errors = [];
        
        if (!this.title || !this.title.trim()) {
            errors.push('Le titre est requis');
        }
        if (!this.description || !this.description.trim()) {
            errors.push('La description est requise');
        }
        if (this.totalAmount <= 0) {
            errors.push('Le montant total doit être supérieur à 0');
        }
        if (this.amountPaid < 0) {
            errors.push('Le montant payé ne peut pas être négatif');
        }
        if (this.amountPaid > this.totalAmount) {
            errors.push('Le montant payé ne peut pas dépasser le montant total');
        }
        if (!this.dueDate) {
            errors.push('La date d\'échéance est requise');
        }
        if (!this.type || !['payable', 'receivable'].includes(this.type)) {
            errors.push('Le type doit être "payable" ou "receivable"');
        }
        if (this.interestRate < 0 || this.interestRate > 100) {
            errors.push('Le taux d\'intérêt doit être entre 0 et 100');
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }
}