export class Reinmbursement{
    constructor(id, type, montant, date, auteur, impayes){
        this.id= id;
        this.type= type;
        this.montant= montant;
        this.date= date;
        this.auteur= auteur;
        this.impayes= impayes;
    }

    toObject(){
        return{
            'id': this.id,
            'type': this.type,
            'montant': this.montant,
            'date': this.date,
            'auteur': this.auteur,
            'impayes': this.impayes
        }
    }

    fromObject(object){
        this.id= object.id;
        this.type= object.type;
        this.montant= object.montant;
        this.date= object.date;
        this.auteur= object.auteur;
        this.impayes= this.impayes;
    }
}