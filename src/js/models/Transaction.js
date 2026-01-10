export class Transaction{
    constructor(id, type, montant, motif, date, auteur, document){
        this.id=id;
        this.type= type;
        this.montant= montant;
        this.motif= motif;
        this.date= date;
        this.auteur= auteur;
        this.document= document;
    }
    
    toObject(){
        return {
           "id": this.id, 
           "type": this.type, 
           "montant": this.montant, 
           "motif": this.motif,
           "date": this.date, 
           "auteur": this.auteur, 
           "document": this.document 
        }
    }

    fromObject(object){
        this.id= object.id;
        this.type= object.type;
        this.montant= object.montant;
        this.motif= object.motif;
        this.date= object.date;
        this.auteur= object.auteur;
        this.document= object.document;
    }
}