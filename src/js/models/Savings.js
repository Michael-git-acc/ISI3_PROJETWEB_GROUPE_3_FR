export class Saving{
    constructor(id,type, objective, montant, motif, date, auteur){
        this.id= id;
        this.type= type;
        this.objective= objective;
        this.montant= montant;
        this.motif= motif;
        this.date= date;
        this.auteur= auteur;
    }

    toObject(){
        return {
            'id': this.id,
            'type': this.type,
            'objective': this.objective,
            'montant': this.montant,
            'motif': this.motif,
            'date': this.date,
            'auteur': this.auteur,
        };
    }

    fromObject(object){
        this.id= object.id;
        this.type= object.type;
        this.objective= object.objective.
        this.montant= object.montant;
        this.motif= object.motif;
        this.date= object.date;
        this.auteur= object.auteur;
    }
}