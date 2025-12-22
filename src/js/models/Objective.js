class Objective{
    constructor(id,type, montant, motif, dateDebut, auteur, montantAtteint, dateFin, color){
        this.id= id;
        this.type= type;
        this.montant= montant;
        this.motif= motif;
        this.dateDebut= dateDebut;
        this.auteur= auteur;
        this.montantAtteint= montantAtteint;
        this.dateFin= dateFin;
        this.color= color;
    }

    toObject(){
        return {
            'id': this.id,
            'type': this.type,
            'montant': this.montant,
            'motif': this.motif,
            'dateDebut': this.dateDebut,
            'auteur': this.auteur,
            'montantAtteint': this.montantAtteint,
            'dateFin': this.dateFin,
            'color': this.color
        };
    }

    fromObject(object){
        this.id= object.id;
        this.type= object.type;
        this.montant= object.montant;
        this.motif= object.motif;
        this.dateDebut= object.dateDebut;
        this.auteur= object.auteur;
        this.montantAtteint= object.montantAtteint;
        this.dateFin= object.dateFin;
        this.color= object.color;
    }
}